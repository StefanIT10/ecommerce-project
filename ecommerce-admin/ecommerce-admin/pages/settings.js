import Layout from "@/components/Layout";
import {useEffect, useState} from "react";
import axios from "axios";
import Spinner from "@/components/Spinner";
import {withSwal} from "react-sweetalert2";

function SettingsPage({swal}) {
    const [products, setProducts] = useState([]);
    const [featuredProductId, setFeaturedProductId] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [shippingFee, setShippingFee] = useState('');

    useEffect(() => {
        setIsLoading(true);
        fetchAll().then(() => {
            setIsLoading(false);
        });
    }, []);

    async function fetchAll() {
        await axios.get('/api/products').then(res => {
            setProducts(res.data);
        });
        await axios.get('/api/settings?name=featuredProductId').then(res => {
            setFeaturedProductId(res.data.value);
        });
        await axios.get('/api/settings?name=shippingFee').then(res => {
            setShippingFee(res.data.value);

        });
    }

    async function saveSettings() {
        if (shippingFee < 0) {
            await swal.fire({
                title: 'Shipping fee cannot be negative',
                icon: 'error',
                confirmButtonColor: '#d55',
            });
            return;
        }
        setIsLoading(true);
        await axios.put('/api/settings', {
            name: 'featuredProductId',
            value: featuredProductId,
        });
        await axios.put('/api/settings', {
            name: 'shippingFee',
            value: shippingFee,
        });
        setIsLoading(false);
        await swal.fire({
            title: 'Settings saved',
            icon: 'success',
            confirmButtonColor: '#28a745',
        });
    }

    return (
        <Layout>
            <h1>Settings</h1>
            {isLoading && (
                <div className="text-center my-4">
                    <Spinner fullWidth={true}/>
                </div>
            )}
            {!isLoading && (
                <>
                    <label>Featured product</label>
                    <select value={featuredProductId} onChange={ev => setFeaturedProductId(ev.target.value)}>
                        {products.length > 0 && products.map(product => (
                            <option value={product._id} /* eslint-disable-line react/jsx-key */>
                                {product.title}
                            </option>
                        ))}
                    </select>
                    <label>Shipping price (in USD)</label>
                    <input type="number"
                           min="0"
                           value={shippingFee}
                           placeholder="Shipping fee"
                           onChange={ev => setShippingFee(ev.target.value)}
                    />
                    <div>
                        <button onClick={saveSettings} className="btn-primary">Save settings</button>
                    </div>
                </>
            )}
        </Layout>
    );
}

export default withSwal(({swal}) => (
    <SettingsPage swal={swal}/>
));