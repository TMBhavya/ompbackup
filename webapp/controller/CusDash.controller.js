sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
    "use strict";

    return Controller.extend("ompui.controller.CustomerDash", {
        onInit: function () {
            // Sample product data
            var oProducts = new JSONModel({
                products: [
                    { name: "Wireless Earbuds", price: "$49", img: "images/product1.jpg" },
                    { name: "Smartwatch", price: "$99", img: "images/product2.jpg" },
                    { name: "Bluetooth Speaker", price: "$59", img: "images/product3.jpg" },
                    { name: "Running Shoes", price: "$120", img: "images/product4.jpg" },
                    { name: "Backpack", price: "$40", img: "images/product5.jpg" },
                    { name: "Sunglasses", price: "$25", img: "images/product6.jpg" }
                ]
            });
            this.getView().setModel(oProducts, "products");
        }
    });
});
