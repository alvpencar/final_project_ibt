require('dotenv').config();
const { ethers } = require('ethers');
const { SuiClient } = require('@mysten/sui.js/client');
const { TransactionBlock } = require('@mysten/sui.js/transactions');
const { Ed25519Keypair } = require('@mysten/sui.js/keypairs/ed25519');
const { decodeSuiPrivateKey } = require('@mysten/sui.js/cryptography');

// --- TUS IDs FIJOS (Sacados de tus logs anteriores) ---
const MY_SUI_PACKAGE_ID = '0x6931abe87d41ff328bad4321f911e71517101053f086faee1e1cac1c3d18f67b';
const MY_SUI_TREASURY_CAP = '0x9a31bbbadbe5ca49d3bac81cde673e1408c961823f4a2e77da73de6725481287';
// -----------------------------------------------------

async function main() {
    console.log("🚀 PUENTE IBT: Iniciando sistemas (Versión Hardcode)...");

    if (!process.env.SUI_PRIVATE_KEY) {
        throw new Error("❌ FALTA SUI_PRIVATE_KEY en el archivo .env (Revisa que la llave siga ahí)");
    }

    // 1. CONFIGURACIÓN SUI
    const { secretKey } = decodeSuiPrivateKey(process.env.SUI_PRIVATE_KEY);
    const suiKeypair = Ed25519Keypair.fromSecretKey(secretKey);
    const suiClient = new SuiClient({ url: 'http://127.0.0.1:9000' });

    console.log("✅ Conectado a Sui como:", suiKeypair.toSuiAddress());

    // 2. CONFIGURACIÓN ETHEREUM
    const ethProvider = new ethers.JsonRpcProvider(process.env.ETH_RPC_URL || 'http://127.0.0.1:8545');
    const ethContract = new ethers.Contract(
        process.env.ETH_CONTRACT_ADDRESS,
        [
            "event Transfer(address indexed from, address indexed to, uint256 value)"
        ],
        ethProvider
    );

    console.log("✅ Conectado a ETH:", process.env.ETH_CONTRACT_ADDRESS);
    console.log("🎧 Escuchando eventos... (Listo para el video)");

    // 3. ESCUCHAR TRANSFERENCIAS
    ethContract.on("Transfer", async (from, to, value) => {
        if (from === ethers.ZeroAddress) return; // Ignorar mint inicial

        console.log(`\n🔔 ¡TRANSFERENCIA DETECTADA!`);
        console.log(`   De: ${from}`);
        console.log(`   Valor: ${value.toString()}`);
        console.log(`   🔄 Ejecutando Mint en Sui...`);

        try {
            const tx = new TransactionBlock();

            // Llamada con los IDs puestos directamente aquí para evitar errores de lectura
            tx.moveCall({
                target: `${MY_SUI_PACKAGE_ID}::ibt::mint`,
                arguments: [
                    tx.object(MY_SUI_TREASURY_CAP),  // ID del Banco
                    tx.pure(value.toString()),       // Cantidad
                    tx.pure(suiKeypair.toSuiAddress()) // Te lo mandamos a TI MISMO (Admin) para que veas el balance
                ],
            });

            const result = await suiClient.signAndExecuteTransactionBlock({
                signer: suiKeypair,
                transactionBlock: tx,
                options: { showEffects: true },
            });

            if (result.effects.status.status === 'success') {
                console.log(`   🎉 ¡ÉXITO! Tokens recibidos en Sui.`);
                console.log(`   (Corre a poner 'sui client balance' en la otra terminal)`);
            } else {
                console.log(`   ⚠️ Error en la transacción de Sui.`);
            }

        } catch (error) {
            console.error(`   ❌ Fallo crítico:`, error);
        }
    });
}

main();
