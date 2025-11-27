sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], function(Controller, JSONModel, MessageToast) {
    "use strict";

    return Controller.extend("omp.ompui.controller.EmpDash", {

        onInit: function () {
            this.loadAllData();
            this._loadUserAndClock();
            sap.ui.getCore().getEventBus().subscribe("omp", "ordersChanged", this.loadAllData, this);
        },

        _loadUserAndClock: function () {
            const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
            const username = user.name || user.email || "Employee";

            if (!this.getView().getModel()) {
                this.getView().setModel(new JSONModel({}));
            }

            this.getView().getModel().setProperty("/username", username);

            setInterval(() => {
                this.getView().getModel().setProperty("/clock",
                    new Date().toLocaleTimeString()
                );
            }, 1000);
        },

        loadAllData: function () {

            const allOrders = JSON.parse(localStorage.getItem("orders")) || [];
            const products = JSON.parse(localStorage.getItem("products")) || [];

            const pending = allOrders.filter(o => o.status === "Pending");
            const approved = allOrders.filter(o => o.status === "Approved");
            const rejected = allOrders.filter(o => o.status === "Rejected");

            this.getView().setModel(new JSONModel({
                allOrders,
                pendingOrdersCount: pending.length,
                approvedOrdersCount: approved.length,
                rejectedOrdersCount: rejected.length,
                totalOrders: allOrders.length,
                totalProducts: products.length,
                donutData: [
                    { status: "Approved", count: approved.length },
                    { status: "Pending", count: pending.length },
                    { status: "Rejected", count: rejected.length }
                ]
            }));
        },

        // NAVIGATION
        onNavAllOrders: function () {
            this._nav("OrdersFiltered", "all");
        },
        onNavPending: function () {
            this._nav("OrdersFiltered", "pending");
        },
        onNavApproved: function () {
            this._nav("OrdersFiltered", "approved");
        },
        onNavRejected: function () {
            this._nav("OrdersFiltered", "rejected");
        },

        onNavAddProduct: function () {
            this._nav("AddProduct");
        },

        // ⭐ NEW : Navigate to Customer List
        onNavCustomers: function () {
            this._nav("CustomerList");
        },

        _nav: function (route, filter) {
            sap.ui.core.UIComponent.getRouterFor(this).navTo(route, { filter });
        },

        onLogout: function () {
            MessageToast.show("Logging out...");
            sap.ui.core.UIComponent.getRouterFor(this).navTo("Login");
        }

    });
});
