sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast"
], function (Controller, JSONModel, MessageToast) {
  "use strict";

  return Controller.extend("omp.ompui.controller.Cart", {
    onInit: function () {
      this._loadCart();
      sap.ui.getCore().getEventBus().subscribe("omp", "cartChanged", this._loadCart, this);
    },

    _loadCart: function () {
      const aCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const iTotal = aCart.reduce((acc, p) => acc + (Number(p.price) * (p.qty || 1)), 0);
      this.getView().setModel(new JSONModel({ cart: aCart, cartTotal: iTotal }));
    },

    onCheckout: function () {
      // create orders for all cart items
      let aCart = JSON.parse(localStorage.getItem("cart") || "[]");
      if (!aCart.length) { MessageToast.show("Cart empty"); return; }

      let aOrders = JSON.parse(localStorage.getItem("orders") || "[]");
      const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");

      aCart.forEach(item => {
        aOrders.push({
          orderId: aOrders.length + 1,
          productId: item.productId,
          productName: item.name,
          customerName: user.name || user.email || "guest",
          status: "Pending",
          createdAt: (new Date()).toISOString()
        });
      });

      localStorage.setItem("orders", JSON.stringify(aOrders));
      localStorage.setItem("cart", JSON.stringify([]));
      MessageToast.show("Checkout successful");

      // notify other dashboards
      sap.ui.getCore().getEventBus().publish("omp", "ordersChanged");
      sap.ui.getCore().getEventBus().publish("omp", "cartChanged");

      // navigate to customer dashboard
      this.getOwnerComponent().getRouter().navTo("CustDash");
    }
  });
});
