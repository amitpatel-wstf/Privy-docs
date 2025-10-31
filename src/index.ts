import { APIError, PrivyAPIError } from '@privy-io/node';
import { privy } from './config.js';
// step 1 -> Create EVM Wallet
async function createWallet() {
    try {
        const createdWallet = await privy.wallets().create({ chain_type: 'ethereum' });
        console.log("Wallet => ",createdWallet);
        const walletId = createdWallet.id;
        console.log("Wallet ID => ", walletId);
    } catch (error) {
        if (error instanceof APIError) {
            // When the library is unable to connect to the API,
            // or if the API returns a non-success status code (i.e., 4xx or 5xx response),
            // a subclass of `APIError` will be thrown:
            console.log(error.status); // 400
            console.log(error.name); // BadRequestError
        } else if (error instanceof PrivyAPIError) {
            // Other errors from the Privy SDK all subclass `PrivyAPIError`.
            console.log(error.message);
        } else {
            // This error is not related to the Privy SDK.
            throw error;
        }
    }
}

// createWallet();
const walletId = "";
