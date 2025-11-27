sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/core/UIComponent"
], function (Controller, JSONModel, MessageToast, UIComponent) {
    "use strict";

    return Controller.extend("omp.ompui.controller.UserProfile", {

        onInit: function () {
            const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");

            this.getView().setModel(new JSONModel({
                name: user.name,
                email: user.email
            }));
        },

        onBack: function () {
            UIComponent.getRouterFor(this).navTo("CustDash");
        },

        // ✨ Change Username
        onChangeUsername: function () {
            const newName = this.byId("newName").getValue().trim();
            if (!newName) return MessageToast.show("Enter a valid name");

            let user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
            user.name = newName;

            // update session
            sessionStorage.setItem("ompLoggedInUser", JSON.stringify(user));

            // update stored users list
            let users = JSON.parse(localStorage.getItem("ompUsers") || "[]");
            users = users.map(u => {
                if (u.email === user.email) u.name = newName;
                return u;
            });
            localStorage.setItem("ompUsers", JSON.stringify(users));

            this.getView().getModel().setProperty("/name", newName);

            MessageToast.show("Username updated!");
        },

        // ✨ Reset Password
        onResetPassword: function () {
            const newPass = this.byId("newPassword").getValue().trim();
            if (!newPass) return MessageToast.show("Enter a valid password");

            let user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");

            let users = JSON.parse(localStorage.getItem("ompUsers") || "[]");
            users = users.map(u => {
                if (u.email === user.email) u.password = newPass;
                return u;
            });

            localStorage.setItem("ompUsers", JSON.stringify(users));

            MessageToast.show("Password reset successful!");
        }
    });
});
