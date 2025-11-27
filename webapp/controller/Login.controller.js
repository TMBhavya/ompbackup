sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/core/UIComponent"
], function (Controller, MessageToast, UIComponent) {
    "use strict";

    return Controller.extend("omp.ompui.controller.Login", {

        onInit: function () {
            // Auto-slide Carousel every 3 seconds
            const oCarousel = this.byId("loginCarousel");
            if (oCarousel) {
                setInterval(() => {
                    const pages = oCarousel.getPages();
                    if (!pages.length) return;

                    const current = oCarousel.getActivePage();
                    const index = pages.indexOf(current);
                    const nextIndex = (index + 1) % pages.length;

                    oCarousel.setActivePage(pages[nextIndex]);
                }, 3000);
            }
        },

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

            sessionStorage.setItem("ompLoggedInUser", JSON.stringify(user));

            const router = UIComponent.getRouterFor(this);
            router.navTo(user.role === "employee" ? "EmpDash" : "CustDash");

            MessageToast.show(`Welcome, ${user.name}!`);
        },

        goSignup: function () {
            UIComponent.getRouterFor(this).navTo("Signup");
        }

    });
});
