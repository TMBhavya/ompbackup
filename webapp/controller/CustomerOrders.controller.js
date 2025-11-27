sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/UIComponent",
    "sap/m/MessageToast"
], function(Controller, JSONModel, UIComponent, MessageToast) {
    "use strict";

    return Controller.extend("omp.ompui.controller.CustomerOrders", {

        onInit: function () {
            const oRouter = UIComponent.getRouterFor(this);
            oRouter.getRoute("CustomerOrders").attachPatternMatched(this._onRouteMatched, this);

            this.getView().setModel(new JSONModel({}));
        },

        _onRouteMatched: function (oEvent) {
            const email = decodeURIComponent(oEvent.getParameter("arguments").email);

            if (!email) {
                MessageToast.show("Invalid customer!");
                return;
            }

            this._loadOrdersForCustomer(email);
        },

        _loadOrdersForCustomer: function (email) {

            // All orders
            const allOrders = JSON.parse(localStorage.getItem("orders") || "[]");
            const customerOrders = allOrders.filter(o => o.userEmail === email);

            // ✅ Load customers from correct storage key
            const allUsers = JSON.parse(localStorage.getItem("ompUsers") || "[]");

            // Find matching user
            const userRecord = allUsers.find(u => u.email === email);

            const correctName = userRecord ? userRecord.name : "Unknown";

            // Update model
            this.getView().getModel().setProperty("/customerEmail", email);
            this.getView().getModel().setProperty("/customerName", correctName);
            this.getView().getModel().setProperty("/orders", customerOrders);
        },

        onBack: function () {
            UIComponent.getRouterFor(this).navTo("CustomerList");
        }

    });
});
