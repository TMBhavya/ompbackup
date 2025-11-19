sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/core/UIComponent"
], function (Controller, MessageToast, UIComponent) {
    "use strict";

    return Controller.extend("omp.ompui.controller.Login", {

        onLogin: function () {
            const oView = this.getView();

            const email = oView.byId("loginEmail").getValue().trim();
            const password = oView.byId("loginPassword").getValue().trim();

            let users = JSON.parse(localStorage.getItem("ompUsers") || "[]");

            const user = users.find(u => u.email === email && u.password === password);

            if (!user) {
                MessageToast.show("Invalid credentials!");
                return;
            }

            // Save logged-in user in session
            sessionStorage.setItem("ompLoggedInUser", JSON.stringify(user));

            // Navigate to correct dashboard
            const router = UIComponent.getRouterFor(this);
            if (user.role === "employee") {
                router.navTo("EmpDash");
            } else {
                router.navTo("CustDash");
            }

            MessageToast.show(`Welcome, ${user.name}!`);
        },

        goSignup: function () {
            UIComponent.getRouterFor(this).navTo("Signup");
        }

    });
});
