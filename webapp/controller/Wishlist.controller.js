sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], function(Controller, MessageToast, JSONModel) {
    "use strict";

    return Controller.extend("omp.ompui.controller.Wishlist", {

        onInit: function () {

            // FIX: Make sure model exists
            if (!this.getView().getModel()) {
                this.getView().setModel(new JSONModel({ wishlist: [] }));
            }

            this._loadWishlist();
        },

        _loadWishlist: function () {
            const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
            const wishlistKey = `wishlist_${user.email || "guest"}`;

            const aWishlist = JSON.parse(localStorage.getItem(wishlistKey) || "[]");
            this.getView().getModel().setProperty("/wishlist", aWishlist);
        },

        onRemove: function (oEvent) {
            const oItem = oEvent.getSource().getParent().getBindingContext().getObject();

            const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
            const wishlistKey = `wishlist_${user.email || "guest"}`;

            let aWishlist = JSON.parse(localStorage.getItem(wishlistKey) || "[]");
            aWishlist = aWishlist.filter(p => p.productId !== oItem.productId);

            localStorage.setItem(wishlistKey, JSON.stringify(aWishlist));
            this._loadWishlist();

            MessageToast.show("Removed from wishlist ❤️");
        }

    });
});
