import Header from "@/components/Header";
import styled from "styled-components";
import Center from "@/components/Center";
import {mongooseConnect} from "@/lib/mongoose";
import {Product} from "@/models/Product";
import ProductsGrid from "@/components/ProductsGrid";
import Title from "@/components/Title";
import {getServerSession} from "next-auth";
import {authOptions} from "@/pages/api/auth/[...nextauth]";
import {WishedProduct} from "@/models/WishedProduct";
import Link from "next/link";

const ProductsWrapper = styled.div`
  min-height: 700px;
`;


export default function ProductsPage({products, wishedProducts, currentPage, totalPages}) {
    return (
        <>
            <Header />
            <Center>
                <Title>All products</Title>
                <ProductsWrapper>
                    <ProductsGrid products={products} wishedProducts={wishedProducts} />
                </ProductsWrapper>
                <br/>
                {/* Paginacija */}
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px', justifyContent: 'center'}}>
                    {Array.from({ length: totalPages }, (_, i) => (
                        <Link
                            key={i}
                            href={`/products?page=${i + 1}`}
                            style={{
                                padding: '5px 10px',
                                border: currentPage === i + 1 ? '2px solid black' : '1px solid #ccc',
                                borderRadius: '4px',
                                textDecoration: 'none',
                                color: currentPage === i + 1 ? 'black' : '#555',
                            }}
                        >
                            {i + 1}
                        </Link>
                    ))}
                </div>
            </Center>
        </>
    );
}

export async function getServerSideProps(ctx) {
    await mongooseConnect();

    const page = parseInt(ctx.query.page || '1');
    const limit = 12;
    const skip = (page - 1) * limit;

    const products = await Product.find({}, null, {
        sort: { _id: -1 },
        skip,
        limit,
    });

    const totalProducts = await Product.countDocuments();

    const session = await getServerSession(ctx.req, ctx.res, authOptions);
    const wishedProducts = session?.user
        ? await WishedProduct.find({
            userEmail: session.user.email,
            product: products.map(p => p._id.toString()),
        })
        : [];

    return {
        props: {
            products: JSON.parse(JSON.stringify(products)),
            wishedProducts: wishedProducts.map(i => i.product.toString()),
            currentPage: page,
            totalPages: Math.ceil(totalProducts / limit),
        },
    };
}
