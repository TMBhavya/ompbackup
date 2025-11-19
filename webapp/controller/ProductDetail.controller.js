sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast"
], function (Controller, JSONModel, MessageToast) {
  "use strict";

  return Controller.extend("omp.ompui.controller.ProductDetail", {
    onInit: function () {
      const oRouter = this.getOwnerComponent().getRouter();
      oRouter.getRoute("ProductDetail").attachPatternMatched(this._onRouteMatched, this);
    },

    _onRouteMatched: function (oEvent) {
      const sId = oEvent.getParameter("arguments").productId;
      const aProducts = JSON.parse(localStorage.getItem("products") || "[]");
      const oProduct = aProducts.find(p => String(p.productId) === String(sId)) || {};
      this.getView().setModel(new JSONModel({ product: oProduct }));
    },

    onAddToCart: function () {
      const oProduct = this.getView().getModel().getProperty("/product");
      let aCart = JSON.parse(localStorage.getItem("cart") || "[]");
      aCart.push(Object.assign({}, oProduct, { qty: 1 }));
      localStorage.setItem("cart", JSON.stringify(aCart));
      MessageToast.show("Added to cart");
      sap.ui.getCore().getEventBus().publish("omp", "cartChanged");
    },

    onBuyNow: function () {
      const oProduct = this.getView().getModel().getProperty("/product");
      let aOrders = JSON.parse(localStorage.getItem("orders") || "[]");
      const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
      const newOrder = {
        orderId: aOrders.length + 1,
        productId: oProduct.productId,
        productName: oProduct.name,
        customerName: user.name || user.email || "guest",
        status: "Pending",
        createdAt: (new Date()).toISOString()
      };
      aOrders.push(newOrder);
      localStorage.setItem("orders", JSON.stringify(aOrders));
      MessageToast.show("Order placed");
      sap.ui.getCore().getEventBus().publish("omp", "ordersChanged");
      // optionally navigate to a confirmation or EmpDash
    }
  });
});
