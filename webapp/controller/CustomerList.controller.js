sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/core/UIComponent"
], function (Controller, JSONModel, MessageToast, UIComponent) {
    "use strict";

    return Controller.extend("omp.ompui.controller.CustomerList", {

        onInit: function () {
            const oModel = new JSONModel({});
            this.getView().setModel(oModel);

            this._loadCustomers();
        },

        _loadCustomers: function () {

            const allOrders = JSON.parse(localStorage.getItem("orders") || "[]");
            const allUsers = JSON.parse(localStorage.getItem("users") || "[]");

            const map = {};

            allOrders.forEach(order => {
                if (!order.userEmail) return;

                const user = allUsers.find(u => u.email === order.userEmail);

                map[order.userEmail] = {
                    email: order.userEmail,
                    name: user ? user.name : order.userEmail
                };
            });

            this.getView().getModel().setProperty("/customers", Object.values(map));
        },

        onCustomerSelect: function (oEvent) {
            const ctx = oEvent.getParameter("listItem").getBindingContext();
            const email = ctx.getProperty("email");

            UIComponent.getRouterFor(this).navTo("CustomerOrders", {
                email: encodeURIComponent(email)
            });
        }

    });
});
