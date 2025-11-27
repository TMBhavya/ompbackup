// webapp/controller/Orders.controller.js
sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast"
], function (Controller, JSONModel, MessageToast) {
  "use strict";

  return Controller.extend("omp.ompui.controller.Orders", {

    onInit: function () {
      const oRouter = this.getOwnerComponent().getRouter();
      // Support both routes: /orders and /orders/{filter}
      if (oRouter.getRoute("OrdersFiltered")) {
        oRouter.getRoute("OrdersFiltered").attachPatternMatched(this._onRouteMatched, this);
      }
      if (oRouter.getRoute("Orders")) {
        oRouter.getRoute("Orders").attachPatternMatched(this._onRouteMatched, this);
      }

      // refresh when orders change elsewhere
      sap.ui.getCore().getEventBus().subscribe("omp", "ordersChanged", this._onOrdersChanged, this);
    },

    _onOrdersChanged: function () {
      // re-run the route matched logic with the current URL args
      // easiest is to call router to re-route to same route so _onRouteMatched runs
      const oRouter = this.getOwnerComponent().getRouter();
      const oHash = window.location.hash || "";
      // trigger refresh by re-attaching current route handler:
      this._onRouteMatched({ getParameter: () => ({ arguments: (oRouter.getHashChanger().getHash() ? oRouter.getHashChanger().getHash().split('/') : []) }) });
      // simpler: just reload current data without relying on args:
      // this._loadAndSetModel(this._lastFilter);
    },

    _onRouteMatched: function (oEvent) {
      // read filter argument if present
      const oArgs = oEvent.getParameter ? oEvent.getParameter("arguments") : (oEvent && oEvent.arguments) || {};
      const sFilter = oArgs && oArgs.filter ? String(oArgs.filter).toLowerCase() : null;

      // determine logged in user and role
      let oUser = null;
      try {
        oUser = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "null");
      } catch (e) {
        oUser = null;
      }
      const bIsEmployee = oUser && oUser.role === "employee";

      // load all orders
      const aOrders = JSON.parse(localStorage.getItem("orders") || "[]");

      // if customer -> show only that customer's orders
      let aFiltered = aOrders;
      if (!bIsEmployee && oUser) {
        const sCustName = (oUser.name || oUser.email || "").toString();
        aFiltered = aOrders.filter(o => (o.customerName || "").toString() === sCustName);
      }

      // apply route filter (pending/approved/rejected) if provided
      if (sFilter) {
        if (sFilter === "pending" || sFilter === "approved" || sFilter === "rejected") {
          aFiltered = aFiltered.filter(o => ((o.status || "").toString().toLowerCase()) === sFilter);
        }
        // allow "all" or other values to fall through showing everything in scope (employee->all, customer->their orders)
      }

      // set model including role flag so view can bind to it
      const oModel = new JSONModel({
        orders: aFiltered,
        isEmployee: !!bIsEmployee
      });

      this.getView().setModel(oModel);
      // keep for refresh if needed
      this._lastFilter = sFilter;
    },

    onApprove: function (oEvent) {
      // guard: only employee can approve
      const oModelRoot = this.getView().getModel().getData();
      if (!oModelRoot.isEmployee) {
        MessageToast.show("Only employees can approve orders.");
        return;
      }

      const oCtx = oEvent.getSource().getBindingContext();
      const oOrder = oCtx.getObject();
      this._updateOrderStatus(oOrder.orderId, "Approved");
      MessageToast.show("Order Approved");
    },

    onReject: function (oEvent) {
      // guard: only employee can reject
      const oModelRoot = this.getView().getModel().getData();
      if (!oModelRoot.isEmployee) {
        MessageToast.show("Only employees can reject orders.");
        return;
      }

      const oCtx = oEvent.getSource().getBindingContext();
      const oOrder = oCtx.getObject();
      this._updateOrderStatus(oOrder.orderId, "Rejected");
      MessageToast.show("Order Rejected");
    },

    _updateOrderStatus: function (orderId, newStatus) {
      const aOrders = JSON.parse(localStorage.getItem("orders") || "[]");
      const i = aOrders.findIndex(o => o.orderId === orderId);
      if (i !== -1) {
        aOrders[i].status = newStatus;
        aOrders[i].updatedAt = new Date().toISOString();
        localStorage.setItem("orders", JSON.stringify(aOrders));

        // publish change so EmpDash & other views refresh without manual reload
        sap.ui.getCore().getEventBus().publish("omp", "ordersChanged");

        // navigate to filtered list for this status (employee will see it)
        this.getOwnerComponent().getRouter().navTo("OrdersFiltered", { filter: newStatus.toLowerCase() }, true);
      }
    }

  });
});
