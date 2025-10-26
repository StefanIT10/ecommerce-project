
import {createContext, useEffect, useState} from "react";
import { showToast} from "@/components/Toast";

export const CartContext = createContext({});

export function CartContextProvider({ children }) {
    const ls = typeof window !== "undefined" ? window.localStorage : null;
    const [cartProducts, setCartProducts] = useState([]);

    useEffect(() => {
        if (cartProducts?.length > 0) {
            ls?.setItem("cart", JSON.stringify(cartProducts));
        }
    }, [cartProducts]);

    useEffect(() => {
        if (ls && ls.getItem("cart")) {
            setCartProducts(JSON.parse(ls.getItem("cart")));
        }
    }, []);

    function addProduct(productId, stock = 0) {
        const countInCart = cartProducts.filter(id => id === productId).length;

        if (countInCart >= stock) {
            showToast("Not enough units in stock", "error");
            return false;
        }

        setCartProducts(prev => [...prev, productId]);
        return true;
    }

    function removeProduct(productId) {
        setCartProducts(prev => {
            const pos = prev.indexOf(productId);
            if (pos !== -1) {
                const newCart = prev.filter((_, index) => index !== pos);
                if (newCart.length === 0) ls?.clear();
                return newCart;
            }
            return prev;
        });
    }

    function clearCart() {
        setCartProducts([]);
        ls?.clear();
    }

    return (
        <CartContext.Provider
            value={{ cartProducts, setCartProducts, addProduct, removeProduct, clearCart }}
        >
            {children}
        </CartContext.Provider>
    );
}
