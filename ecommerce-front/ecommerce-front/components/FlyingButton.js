import styled from "styled-components";
import { ButtonStyle } from "@/components/Button";
import { primary } from "@/lib/colors";
import { CartContext } from "@/components/CartContext";
import { useContext, useEffect, useRef } from "react";

const FlyingButtonWrapper = styled.div`
    button {
        ${ButtonStyle};
        ${props =>
                props.main
                        ? `
      background-color: ${primary};
      color:white;
    `
                        : `
      background-color: transparent;
      border: 1px solid ${primary};
      color:${primary};
    `}
        ${props =>
                props.white &&
                `
      background-color: white;
      border: 1px solid white;
      font-weight:500;
    `}
    }

    @keyframes fly {
        100% {
            top: 0;
            left: 65%;
            opacity: 0;
            max-width: 50px;
            max-height: 50px;
        }
    }

    img {
        display: none;
        max-width: 100px;
        max-height: 100px;
        opacity: 1;
        position: fixed;
        z-index: 5;
        border-radius: 10px;
    }

    .fly-anim {
        animation: fly 1s forwards;
    }
`;

export default function FlyingButton(props) {
    const { addProduct } = useContext(CartContext);
    const imgRef = useRef();

    function triggerAnimation(ev) {
        if (!imgRef.current) return;
        const img = imgRef.current;

        // reset pre svake animacije
        img.style.display = "inline-block";
        img.style.opacity = "1";
        img.classList.remove("fly-anim");

        // pozicija slike
        img.style.left = ev.clientX - 50 + "px";
        img.style.top = ev.clientY - 50 + "px";

        // da browser registruje remove → add
        setTimeout(() => {
            img.classList.add("fly-anim");
        }, 10);

        // posle animacije skloni
        setTimeout(() => {
            img.style.display = "none";
            img.classList.remove("fly-anim");
        }, 1000);
    }

    useEffect(() => {
        const interval = setInterval(() => {
            const reveal = imgRef.current?.closest("div[data-sr-id]");
            if (reveal?.style.opacity === "1") {
                reveal.style.transform = "none";
            }
        }, 100);

        return () => clearInterval(interval);
    }, []);

    return (
        <FlyingButtonWrapper white={props.white} main={props.main}>
            <img src={props.src} alt="" ref={imgRef} />
            <button
                onClick={ev => {
                    const canAnimate = addProduct(props._id, props.stock);
                    if (canAnimate) {
                        triggerAnimation(ev);
                    }
                }}
                {...props}
            />

        </FlyingButtonWrapper>
    );
}
