sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/ui/core/UIComponent",
  "sap/m/MessageToast"
], function (Controller, JSONModel, UIComponent, MessageToast) {
  "use strict";

  return Controller.extend("omp.ompui.controller.EmpDash", {

    onInit: function () {
      // initial load
      this._loadDashboard();

      // subscribe to events so dashboard updates live
      var oBus = sap.ui.getCore().getEventBus();
      oBus.subscribe("omp", "ordersChanged", this._onExternalChange, this);
      oBus.subscribe("omp", "productsChanged", this._onExternalChange, this);
      // optional: cartChanged if you want to show cart metrics
      oBus.subscribe("omp", "cartChanged", this._onExternalChange, this);
    },

    _onExternalChange: function () {
      // tiny delay to ensure storage was already written by publisher
      setTimeout(() => this._loadDashboard(), 50);
    },

    _loadDashboard: function () {
      // get products and orders from localStorage (use existing keys)
      const aProducts = JSON.parse(localStorage.getItem("products") || "[]");
      const aOrders = JSON.parse(localStorage.getItem("orders") || "[]");

      // compute counts
      const iTotal = aOrders.length;
      const iPending = aOrders.filter(o => (o.status || "").toLowerCase() === "pending").length;
      const iApproved = aOrders.filter(o => (o.status || "").toLowerCase() === "approved").length;
      const iTotalProducts = aProducts.length;

      // donutData per your request: slices (Total, Pending, Approved)
      const aDonutData = [
        { status: "Total", count: iTotal },
        { status: "Pending", count: iPending },
        { status: "Approved", count: iApproved }
      ];

      const oData = {
        products: aProducts,
        orders: aOrders,
        totalOrders: iTotal,
        pendingOrders: iPending,
        approvedOrders: iApproved,
        totalProducts: iTotalProducts,
        donutData: aDonutData,
        lastUpdated: (new Date()).toLocaleString()
      };

      const oModel = new JSONModel(oData);
      this.getView().setModel(oModel);
    },

    /* -------------------- Navigation actions -------------------- */
    onNavAllOrders: function () {
      UIComponent.getRouterFor(this).navTo("Orders");
    },

    onNavPending: function () {
      UIComponent.getRouterFor(this).navTo("OrdersFiltered", { filter: "pending" });
    },

    onNavApproved: function () {
      UIComponent.getRouterFor(this).navTo("OrdersFiltered", { filter: "approved" });
    },

    onNavAddProduct: function () {
      // navigate to AddProduct page
      UIComponent.getRouterFor(this).navTo("AddProduct");
    },

    onLogout: function () {
      sessionStorage.removeItem("ompLoggedInUser");
      MessageToast.show("Logged out successfully");
      UIComponent.getRouterFor(this).navTo("Login");
    },

    /* -------------------- utilities -------------------- */

    refreshDashboard: function () {
      this._loadDashboard();
      MessageToast.show("Dashboard refreshed");
    }

  });
});
