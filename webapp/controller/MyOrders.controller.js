sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast",
  "sap/ui/core/UIComponent"
], function (Controller, JSONModel, MessageToast, UIComponent) {
  "use strict";

  return Controller.extend("omp.ompui.controller.MyOrders", {

    onInit: function () {
      if (!this.getView().getModel()) {
        this.getView().setModel(new JSONModel({}));
      }

      this._loadMyOrders();
      sap.ui.getCore().getEventBus().subscribe("omp", "ordersChanged", this._loadMyOrders, this);
    },

    _getUser: function () {
      return JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
    },

    _loadMyOrders: function () {
      const user = this._getUser();
      const key = "orders_" + (user.email || "guest");

      let orders = JSON.parse(localStorage.getItem(key) || "[]");
      orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      this.getView().getModel().setProperty("/orders", orders);
    },

    onCancelOrder: function (oEvent) {
      const order = oEvent.getSource().getBindingContext().getObject();
      const user = this._getUser();

      const key = "orders_" + (user.email || "guest");
      let userOrders = JSON.parse(localStorage.getItem(key) || "[]");
      let empOrders = JSON.parse(localStorage.getItem("orders") || "[]");

      userOrders = userOrders.map(o => {
        if (o.orderId === order.orderId) o.status = "Cancelled";
        return o;
      });

      empOrders = empOrders.map(o => {
        if (o.orderId === order.orderId) o.status = "Cancelled";
        return o;
      });

      localStorage.setItem(key, JSON.stringify(userOrders));
      localStorage.setItem("orders", JSON.stringify(empOrders));

      MessageToast.show("Order cancelled");

      this._loadMyOrders();
      sap.ui.getCore().getEventBus().publish("omp", "ordersChanged");
    }

  });
});
