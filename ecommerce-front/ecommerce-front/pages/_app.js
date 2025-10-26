import {createGlobalStyle} from "styled-components";
import {CartContextProvider} from "@/components/CartContext";
import {SessionProvider} from "next-auth/react";

const GlobalStyles = createGlobalStyle`
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

    body {
        background-color: #eee;
        padding: 0;
        margin: 0;
        font-family: 'Poppins', sans-serif;
    }

    hr {
        display: block;
        border: 0;
        border-top: 1px solid #ccc;
    }

    /* Toast styles */
    .toast {
        position: fixed;
        top: -50px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
        font-weight: 500;
        color: white;
        z-index: 9999;
        transition: all 0.5s ease;
    }
    .toast.warning {
        background-color: #ff9800;
    }

    .toast.error {
        background-color: #f44336;
    }

    .toast.success {
        background-color: #4caf50;
    }

    .toast.info {
        background-color: #2196f3;
    }
`;



export default function App({ Component, pageProps: {session, ...pageProps } }) {
  return (
    <>
      <GlobalStyles />
      <SessionProvider session={session}>
        <CartContextProvider>
          <Component {...pageProps} />
        </CartContextProvider>
      </SessionProvider>
    </>
  );
}
