sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/m/MessageToast",
  "sap/ui/model/json/JSONModel"
], function (Controller, MessageToast, JSONModel) {
  "use strict";

  return Controller.extend("omp.ompui.controller.EmployeeDashboard", {

    onInit: function () {
      const oRouter = this.getOwnerComponent().getRouter();
      oRouter.getRoute("EmpDash").attachPatternMatched(this._onRouteMatched, this);

      const oBus = sap.ui.getCore().getEventBus();
      oBus.subscribe("Orders", "Updated", this._onOrdersUpdated, this);

      const oModel = new JSONModel({ orderStats: [] });
      this.getView().setModel(oModel);

      this._startClock();
    },

    _onRouteMatched: function () {
      this._updateUserAndTime();
      this._updateGreeting();
      this._loadOrderStats();
    },

    _onOrdersUpdated: function () {
      this._loadOrderStats();
    },

    _updateUserAndTime: function () {
      const oUser = JSON.parse(sessionStorage.getItem("ompLoggedInUser"));
      const sUsername = oUser ? (oUser.username || oUser.name || oUser.email) : "Unknown User";
      this.byId("empUserText").setText("User: " + sUsername);
    },

    _startClock: function () {
      setInterval(() => {
        const sTime = new Date().toLocaleTimeString();
        this.byId("empTimeText").setText("Time: " + sTime);
      }, 1000);
    },

    _updateGreeting: function () {
      const oUser = JSON.parse(sessionStorage.getItem("ompLoggedInUser"));
      const sUsername = oUser ? (oUser.username || oUser.name || oUser.email) : "User";
      const hour = new Date().getHours();
      let greeting = "Hello";

      if (hour < 12) greeting = "Good morning";
      else if (hour < 18) greeting = "Good afternoon";
      else greeting = "Good evening";

      this.byId("empGreetingText").setText(greeting + ", " + sUsername + "!");
    },

    _loadOrderStats: function () {
      const oUser = JSON.parse(sessionStorage.getItem("ompLoggedInUser"));
      const aOrders = JSON.parse(localStorage.getItem("ompOrders") || "[]");
      const userOrders = oUser ? aOrders.filter(o => o.createdBy === oUser.username) : [];

      const total = userOrders.length;
      const pending = userOrders.filter(o => o.status === "Pending").length;
      const approved = userOrders.filter(o => o.status === "Approved").length;
      const rejected = userOrders.filter(o => o.status === "Rejected").length;

      // Update Tiles
      this.byId("empTotalOrdersTile").setValue(total);
      this.byId("empPendingOrdersTile").setValue(pending);
      this.byId("empApprovedOrdersTile").setValue(approved);
      this.byId("empRejectedOrdersTile").setValue(rejected);

      // Chart Data
      const chartData = [
        { status: "Pending", count: pending },
        { status: "Approved", count: approved },
        { status: "Rejected", count: rejected }
      ];
      this.getView().getModel().setProperty("/orderStats", chartData);

      // Last updated
      const now = new Date();
      this.byId("empLastUpdatedText").setText("Last updated: " + now.toLocaleString());
    },

    onRefreshStats: function () {
      this._loadOrderStats();
      MessageToast.show("Order statistics refreshed!");
    },

    // Navigation functions
    onCreateOrder: function () { this.getOwnerComponent().getRouter().navTo("CreateOrder"); },
    onOrders: function () { this.getOwnerComponent().getRouter().navTo("AllOrders"); },
    onLogout: function () {
      sessionStorage.removeItem("ompLoggedInUser");
      MessageToast.show("Logged out successfully");
      this.getOwnerComponent().getRouter().navTo("Login");
    }

  });
});
