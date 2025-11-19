sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
    "use strict";

    return Controller.extend("omp.ompui.controller.Orders", {

        onInit: function () {
            const oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.getRoute("Orders").attachPatternMatched(this._onRouteMatched, this);
            oRouter.getRoute("OrdersFiltered").attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function (oEvent) {
            const filter = oEvent.getParameter("arguments").filter;

            const aOrders = JSON.parse(localStorage.getItem("orders") || "[]");

            let aFiltered = aOrders;

            if (filter === "pending") {
                aFiltered = aOrders.filter(o => o.status === "pending");
            }
            if (filter === "approved") {
                aFiltered = aOrders.filter(o => o.status === "approved");
            }

            this.getView().setModel(new JSONModel({
                filteredOrders: aFiltered
            }));
        }
    });
});
