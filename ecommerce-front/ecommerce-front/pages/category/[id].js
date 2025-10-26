import Header from "@/components/Header";
import Center from "@/components/Center";
import {Category} from "@/models/Category";
import {Product} from "@/models/Product";
import ProductsGrid from "@/components/ProductsGrid";
import styled from "styled-components";
import {useEffect, useState} from "react";
import axios from "axios";
import Spinner from "@/components/Spinner";
import { getServerSession } from "next-auth";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { WishedProduct } from "@/models/WishedProduct";



const CategoryHeader = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    h1{
        font-size:1.5em;
        margin-right: 10px;
    }
`;

const FiltersWrapper = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 10px;
`;

const Filter = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    background-color: #f5f5f5;
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 0.95em;
    color: #333;
    box-shadow: 0 2px 5px rgba(0,0,0,0.08);
    transition: all 0.2s ease;

    &:hover {
        box-shadow: 0 4px 8px rgba(0,0,0,0.12);
        background-color: #e9e9e9;
    }

    select {
        background-color: transparent;
        border: none;
        outline: none;
        font-size: 0.95em;
        color: #333;
        cursor: pointer;
        padding: 2px 4px;
    }

    span {
        font-weight: 500;
    }
`;

export default function CategoryPage({ category, subCategories, products: initialProducts, wishedProducts}) {
    const [products, setProducts] = useState(initialProducts);
    const [loading, setLoading] = useState(false);

    const [filters, setFilters] = useState({
        sort: '_id-desc',
        properties: category.properties.reduce((acc, p) => {
            acc[p.name] = 'all';
            return acc;
        }, {})
    });

    function handleFilterChange(propName, value) {
        setFilters(prev => ({
            ...prev,
            properties: {...prev.properties, [propName]: value}
        }));
    }

    function handleSortChange(value) {
        setFilters(prev => ({...prev, sort: value}));
    }

    useEffect(() => {
        setLoading(true);
        const catIds = [category._id, ...(subCategories?.map(c => c._id) || [])];
        const params = new URLSearchParams();
        params.set('categories', catIds.join(','));
        params.set('sort', filters.sort);

        Object.entries(filters.properties).forEach(([key, value]) => {
            if (value !== 'all') {
                params.set(key, value);
            }
        });

        axios.get(`/api/products?${params.toString()}`)
            .then(res => setProducts(res.data))
            .finally(() => setLoading(false));
    }, [filters, category, subCategories]);

    return (
        <>
            <Header />
            <Center>
                <CategoryHeader>
                    <h1>{category.name}</h1>
                    <FiltersWrapper>
                        {category.properties.map(prop => (
                            <Filter key={prop.name}>
                                <span>{prop.name}:</span>
                                <select
                                    value={filters.properties[prop.name]}
                                    onChange={ev => handleFilterChange(prop.name, ev.target.value)}
                                >
                                    <option value="all">All</option>
                                    {prop.values.map(val => (
                                        <option key={val} value={val}>{val}</option>
                                    ))}
                                </select>
                            </Filter>
                        ))}
                        <Filter>
                            <span>Sort:</span>
                            <select
                                value={filters.sort}
                                onChange={ev => handleSortChange(ev.target.value)}
                            >
                                <option value="price-asc">price, lowest first</option>
                                <option value="price-desc">price, highest first</option>
                                <option value="_id-desc">newest first</option>
                                <option value="_id-asc">oldest first</option>
                            </select>
                        </Filter>
                    </FiltersWrapper>
                </CategoryHeader>

                {loading && <Spinner fullWidth />}
                {!loading && (
                    <>
                        <br/>
                        {products.length > 0
                            ? <ProductsGrid products={products} wishedProducts={wishedProducts}  />
                            : <div>Sorry, no products found</div>}
                    </>
                )}
            </Center>
        </>
    );
}

export async function getServerSideProps(context) {
    const category = await Category.findById(context.query.id);
    const subCategories = await Category.find({parent: category._id});
    const catIds = [category._id, ...subCategories.map(c => c._id)];
    const products = await Product.find({category: catIds});

    const session = await getServerSession(context.req, context.res, authOptions);
    const wishedProducts = session?.user
        ? await WishedProduct.find({
            userEmail: session.user.email,
            product: products.map(p => p._id.toString()),
        })
        : [];

    return {
        props: {
            category: JSON.parse(JSON.stringify(category)),
            subCategories: JSON.parse(JSON.stringify(subCategories)),
            products: JSON.parse(JSON.stringify(products)),
            wishedProducts: wishedProducts.map(i => i.product.toString())
        }
    };
}