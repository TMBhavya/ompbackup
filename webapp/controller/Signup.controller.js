sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/core/UIComponent"
], function (Controller, MessageToast, UIComponent) {
    "use strict";

    return Controller.extend("omp.ompui.controller.Signup", {

        onInit: function () {
            // Auto-slide Carousel every 3 seconds
            const oCarousel = this.byId("signupCarousel");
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

        onSignup: function () {
            const oView = this.getView();

            const name = oView.byId("signupName").getValue().trim();
            const email = oView.byId("signupEmail").getValue().trim();
            const password = oView.byId("signupPassword").getValue().trim();
            const role = oView.byId("signupRole").getSelectedKey();

            if (!name || !email || !password || !role) {
                MessageToast.show("Please fill all fields!");
                return;
            }

            let users = JSON.parse(localStorage.getItem("ompUsers") || "[]");

            if (users.some(u => u.email === email)) {
                MessageToast.show("User already exists!");
                return;
            }

            users.push({ name, email, password, role });
            localStorage.setItem("ompUsers", JSON.stringify(users));

            MessageToast.show("Account created successfully!");
            UIComponent.getRouterFor(this).navTo("Login");
        },

        goLogin: function () {
            UIComponent.getRouterFor(this).navTo("Login");
        }

    });
});
