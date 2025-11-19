sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast",
  "sap/ui/core/UIComponent"
], function (Controller, JSONModel, MessageToast, UIComponent) {
  "use strict";

  return Controller.extend("omp.ompui.controller.CustDash", {
    onInit: function () {
      this._loadProducts();

      // subscribe to product changes so new products appear instantly
      var oBus = sap.ui.getCore().getEventBus();
      oBus.subscribe("omp", "productsChanged", this._loadProducts, this);
    },

    _loadProducts: function () {
      const aProducts = JSON.parse(localStorage.getItem("products") || "[]");
      // ensure images exist (fallback)
      aProducts.forEach(p => { if (!p.img) p.img = "images/placeholder.png"; });

      this.getView().setModel(new JSONModel({ products: aProducts }));
    },

    onProductPress: function (oEvent) {
      const oCtx = oEvent.getParameter ? oEvent.getParameter("listItem").getBindingContext() : oEvent.getSource().getBindingContext();
      const oProduct = oCtx.getObject();
      // navigate to product detail with productId
      UIComponent.getRouterFor(this).navTo("ProductDetail", { productId: oProduct.productId });
    },

    onAddToCart: function (oEvent) {
      // get binding context product
      const oItem = oEvent.getSource().getParent().getBindingContext();
      const oProduct = oItem.getObject();
      const aCart = JSON.parse(localStorage.getItem("cart") || "[]");

      // reuse productId as unique
      aCart.push(Object.assign({}, oProduct, { qty: 1 }));
      localStorage.setItem("cart", JSON.stringify(aCart));
      MessageToast.show("Added to cart");

      // publish cart changed (so cart badge can update)
      sap.ui.getCore().getEventBus().publish("omp", "cartChanged");
    },

    onBuyNow: function (oEvent) {
      // quick buy: add single order and notify employee dashboard
      const oItem = oEvent.getSource().getParent().getBindingContext().getObject();
      let aOrders = JSON.parse(localStorage.getItem("orders") || "[]");
      const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
      const newOrder = {
        orderId: aOrders.length + 1,
        productId: oItem.productId,
        productName: oItem.name,
        customerName: user.name || user.email || "guest",
        status: "Pending",
        createdAt: (new Date()).toISOString()
      };
      aOrders.push(newOrder);
      localStorage.setItem("orders", JSON.stringify(aOrders));
      MessageToast.show("Order placed");

      // notify employee dashboard
      sap.ui.getCore().getEventBus().publish("omp", "ordersChanged");
      // optionally go to orders or confirmation
    },

    onOpenCart: function () {
      UIComponent.getRouterFor(this).navTo("Cart");
    },

    onSearch: function () {
      MessageToast.show("Search not implemented yet");
    }
  });
});
