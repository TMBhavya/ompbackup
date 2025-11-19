sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/m/MessageToast",
  "sap/ui/core/UIComponent"
], function (Controller, MessageToast, UIComponent) {
  "use strict";

  return Controller.extend("omp.ompui.controller.AddProduct", {

    onAddProduct: function () {
      const name = this.byId("prodName").getValue().trim();
      const price = this.byId("prodPrice").getValue().trim();
      const desc = this.byId("prodDesc").getValue().trim();

      if (!name || !price) {
        MessageToast.show("Enter name & price");
        return;
      }

      let products = JSON.parse(localStorage.getItem("products") || "[]");

      // Ensure unique productId even if items were deleted previously
      const nextId = products.length ? (Math.max.apply(null, products.map(p => p.productId || 0)) + 1) : 1;

      const newProduct = {
        productId: nextId,
        name,
        price,
        desc,
        img: this.byId("prodImg") ? this.byId("prodImg").getValue() : undefined // optional image input
      };

      products.push(newProduct);
      localStorage.setItem("products", JSON.stringify(products));

      // Notify others (CustDash, EmpDash, Cart badge etc.)
      sap.ui.getCore().getEventBus().publish("omp", "productsChanged");

      MessageToast.show("Product added");

      // navigate back to EmpDash
      UIComponent.getRouterFor(this).navTo("EmpDash");
    }

  });
});
