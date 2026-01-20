// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "lib/openzeppelin-contracts/contracts/token/ERC20/ERC20.sol";
import "lib/openzeppelin-contracts/contracts/access/Ownable.sol";

contract IBT is ERC20, Ownable {
    // El constructor define el nombre "Inter Blockchain Token" y símbolo "IBT"
    constructor() ERC20("Inter Blockchain Token", "IBT") Ownable(msg.sender) {}

    // Función MINT: Solo el dueño (tu Backend) puede crear tokens
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }

    // Función BURN: Solo el dueño puede quemar tokens de un usuario
    // (El usuario primero debe aprobar al contrato para que esto funcione)
    function burn(address from, uint256 amount) public onlyOwner {
        _burn(from, amount);
    }
}
