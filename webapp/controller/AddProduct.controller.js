sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/m/MessageToast",
  "sap/ui/core/UIComponent"
], function (Controller, MessageToast, UIComponent) {
  "use strict";

  return Controller.extend("omp.ompui.controller.AddProduct", {

    onAddProduct: function () {
      const name = this.byId("prodName").getValue();
      const price = this.byId("prodPrice").getValue();
      const desc = this.byId("prodDesc").getValue();

      if (!name || !price) {
        MessageToast.show("Enter name & price");
        return;
      }

      let products = JSON.parse(localStorage.getItem("products") || "[]");

      const newProduct = {
        productId: products.length + 1,
        name,
        price,
        desc,
        img: this.byId("prodImg") ? this.byId("prodImg").getValue() : undefined
      };

      products.push(newProduct);
      localStorage.setItem("products", JSON.stringify(products));

      // notify other views
      sap.ui.getCore().getEventBus().publish("omp", "productsChanged");

      MessageToast.show("Product added");
      // clear inputs
      if (this.byId("prodName")) this.byId("prodName").setValue("");
      if (this.byId("prodPrice")) this.byId("prodPrice").setValue("");
      if (this.byId("prodDesc")) this.byId("prodDesc").setValue("");

      UIComponent.getRouterFor(this).navTo("EmpDash");
    }
  });
});
