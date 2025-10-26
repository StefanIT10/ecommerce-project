import {useEffect, useState} from "react";
import {useRouter} from "next/router";
import axios from "axios";
import Spinner from "@/components/Spinner";
import {ReactSortable} from "react-sortablejs";

import Swal from "sweetalert2";

export default function ProductForm({_id, title: existingTitle, description: existingDescription, price: existingPrice,
                                    images: existingImages, category: assignedCategory, properties: assignedProperties,
                                    stock: existingStock}) {
    const [title, setTitle] = useState(existingTitle || '');
    const [description, setDescription] = useState(existingDescription || '');
    const [category, setCategory] = useState(assignedCategory || '');
    const [productProperties, setProductProperties] = useState(assignedProperties || {});
    const [price, setPrice] = useState(existingPrice || '');
    const [images, setImages] = useState(existingImages || []);
    const [goToProducts, setGoToProducts] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(false);
    const [stock, setStock] = useState(existingStock || 0);
    const router = useRouter();

    useEffect(() => {
        setCategoriesLoading(true);
        axios.get('/api/categories').then(result => {
            setCategories(result.data);
            setCategoriesLoading(false);
        })
    }, []);


    async function saveProduct(ev) {
        ev.preventDefault();

        if (!title.trim()) {
            await Swal.fire({
                title: 'Product name is required',
                icon: 'error',
                confirmButtonColor: '#ff6600',
            });
            return;
        }

        if (!category) {
            await Swal.fire({
                title: 'Category is required',
                icon: 'error',
                confirmButtonColor: '#ff6600',
            });
            return;
        }

        if (!price || Number(price) <= 0) {
            await Swal.fire({
                title: 'Price must be greater than 0',
                icon: 'error',
                confirmButtonColor: '#ff6600',
            });
            return;
        }

        if (stock < 0) {
            await Swal.fire({
                title: 'Stock cannot be negative',
                icon: 'error',
                confirmButtonColor: '#ff6600',
            });
            return;
        }

        const data = {title, description, price, images, category, stock,
            properties: productProperties
        };

        try {
            if (_id) {
                await axios.put('/api/products', { ...data, _id });
                await Swal.fire({
                    title: 'Product updated successfully',
                    icon: 'success',
                    confirmButtonColor: '#28a745',
                });
            } else {
                await axios.post('/api/products', data);
                await Swal.fire({
                    title: 'Product created successfully',
                    icon: 'success',
                    confirmButtonColor: '#28a745',
                });
            }

            setGoToProducts(true);
        } catch (err) {
            console.error(err);
            await Swal.fire({
                title: 'Something went wrong',
                icon: 'error',
                confirmButtonColor: '#d55',
            });
        }
    }


    if (goToProducts) {
        router.push('/products');
    }

    async function uploadImages(ev) {
        const files = ev.target?.files;
        if (files?.length > 0) {
            setIsUploading(true);
            const data = new FormData();
            for (const file of files) {
                data.append('file', file);
            }
            const res = await axios.post('/api/upload', data);
            setImages(oldImages => {
                return [...oldImages, ...res.data.links];
            });
            setIsUploading(false);
        }
    }

    function updateImagesOrder(images) {
        setImages(images);
    }

    function setProductProp(propName, value) {
        setProductProperties(prev => {
            const newProductProps = {...prev};
            newProductProps[propName] = value;
            return newProductProps;
        });
    }

    const propertiesToFill = [];
    if (categories.length > 0 && category) {
        let catInfo = categories.find(({_id}) => _id === category);

        while (catInfo) {
            if (catInfo.properties) {
                propertiesToFill.push(...catInfo.properties);
            }
            if (catInfo.parent?._id) {
                catInfo = categories.find(({_id}) => _id === catInfo.parent._id);
            } else {
                break;
            }
        }
    }

    return (
        <form onSubmit={saveProduct}>
            <label>Product name</label>
            <input
                type="text"
                placeholder="Product name"
                value={title}
                onChange={ev => setTitle(ev.target.value)}/>
            <label>Category</label>
            <select value={category}
                    onChange={ev => setCategory(ev.target.value)}>
                <option value="">Uncategorized</option>
                {categories.length > 0 && categories.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                ))}
            </select>
            {categoriesLoading && (
                <Spinner/>
            )}
            {propertiesToFill.length > 0 && propertiesToFill.map(p => (
                <div key={p.name} className="">
                    <label>{p.name[0].toUpperCase() + p.name.substring(1)}</label>
                    <div>
                        <select value={productProperties[p.name]}
                                onChange={ev =>
                                    setProductProp(p.name, ev.target.value)
                                }
                        >
                            {p.values.map(v => (
                                <option key={v} value={v}>{v}</option>
                            ))}
                        </select>
                    </div>
                </div>
            ))}
            <label>
                Photos
            </label>
            <div className="mb-2 flex flex-wrap gap-1">
                <ReactSortable
                    list={images}
                    className="flex flex-wrap gap-1"
                    setList={updateImagesOrder}>
                    {!!images?.length && images.map(link => (
                        <div key={link} className="h-24 bg-white p-4 shadow-sm rounded-sm border border-gray-200">
                            <img src={link} alt="" className="rounded-lg"/>
                        </div>
                    ))}
                </ReactSortable>
                {isUploading && (
                    <div className="h-24 flex items-center">
                        <Spinner/>
                    </div>
                )}
                <label
                    className="w-24 h-24 cursor-pointer text-center flex flex-col items-center justify-center text-sm gap-1 text-primary rounded-sm bg-white shadow-sm border border-primary">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}
                         stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round"
                              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/>
                    </svg>
                    <div>
                        Add image
                    </div>
                    <input type="file" onChange={uploadImages} className="hidden"/>
                </label>
            </div>
            <label>Description</label>
            <textarea
                placeholder="Description"
                value={description}
                onChange={ev => setDescription(ev.target.value)}
            />
            <label>Price (in USD)</label>
            <input
                type="number" placeholder="Price"
                value={price}
                onChange={ev => setPrice(ev.target.value)}
            />
            <label>Stock</label>
            <input
                type="number" placeholder="Stock quantity"
                value={stock}
                min="0"
                onChange={ev => setStock(Number(ev.target.value))}
            />

            <button
                type="submit"
                className="btn-primary">
                Save
            </button>
        </form>
    );
}