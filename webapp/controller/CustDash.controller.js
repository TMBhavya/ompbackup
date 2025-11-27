sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast",
  "sap/ui/core/UIComponent",
  "sap/m/Dialog",
  "sap/m/Button",
  "sap/m/Input",
  "sap/m/Text"
], function (Controller, JSONModel, MessageToast, UIComponent, Dialog, Button, Input, Text) {
  "use strict";

  return Controller.extend("omp.ompui.controller.CustDash", {

    onInit: function () {

      // INIT MODEL
      if (!this.getView().getModel()) {
        this.getView().setModel(new JSONModel({}));
      }

      // Load theme
      if (localStorage.getItem("ompTheme") === "dark") {
        document.body.classList.add("darkMode");
      }

      this._loadProducts();
      sap.ui.getCore().getEventBus().subscribe("omp", "productsChanged", this._loadProducts, this);

      this._loadCartCount();
      sap.ui.getCore().getEventBus().subscribe("omp", "cartChanged", this._loadCartCount, this);

      this._loadUserAndClock();
    },

    // ============== DARK MODE ==============
    onToggleTheme: function () {
      const body = document.body;

      if (body.classList.contains("darkMode")) {
        body.classList.remove("darkMode");
        localStorage.setItem("ompTheme", "light");
        MessageToast.show("Light Mode Enabled");
      } else {
        body.classList.add("darkMode");
        localStorage.setItem("ompTheme", "dark");
        MessageToast.show("Dark Mode Enabled");
      }
    },

    // ============== USER + CLOCK ==============
    _loadUserAndClock: function () {
      const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
      const username = user.name || user.email || "Guest";

      this.getView().getModel().setProperty("/username", username);

      if (!this._clockInterval) {
        this._clockInterval = setInterval(() => {
          const time = new Date().toLocaleTimeString();
          this.getView().getModel().setProperty("/clock", time);
        }, 1000);
      }
    },

    // ============== PRODUCTS ==============
    _loadProducts: function () {
      const aProducts = JSON.parse(localStorage.getItem("products") || "[]");

      aProducts.forEach(p => {
        if (!p.img) p.img = "images/placeholder.png";
      });

      this.getView().getModel().setProperty("/products", aProducts);
    },

    // ============== CART ==============
    _getCartKey: function () {
      const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
      return `cart_${user.email || "guest"}`;
    },

    _loadCartCount: function () {
      const cartKey = this._getCartKey();
      const aCart = JSON.parse(localStorage.getItem(cartKey) || "[]");
      const count = aCart.reduce((s, i) => s + (i.quantity || 0), 0);
      this.getView().getModel().setProperty("/cartCount", count);
    },

    onAddToCart: function (oEvent) {
      const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
      if (!user.email) return MessageToast.show("Please login to add items");

      const oProduct = oEvent.getSource().getParent().getBindingContext().getObject();
      const cartKey = this._getCartKey();

      let aCart = JSON.parse(localStorage.getItem(cartKey) || "[]");
      const item = aCart.find(i => i.productId === oProduct.productId);

      if (item) item.quantity += 1;
      else aCart.push({ ...oProduct, quantity: 1 });

      localStorage.setItem(cartKey, JSON.stringify(aCart));
      MessageToast.show("Added to cart");
      sap.ui.getCore().getEventBus().publish("omp", "cartChanged");
    },

    // ============== WISHLIST ==============
    _getWishlistKey: function () {
      const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
      return `wishlist_${user.email || "guest"}`;
    },

    onAddToWishlist: function (oEvent) {
      const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
      if (!user.email) return MessageToast.show("Please login to add items");

      const oProduct = oEvent.getSource().getParent().getBindingContext().getObject();
      const wishlistKey = this._getWishlistKey();

      let aWishlist = JSON.parse(localStorage.getItem(wishlistKey) || "[]");

      const exists = aWishlist.find(i => i.productId === oProduct.productId);
      if (exists) {
        MessageToast.show("Already in wishlist ❤️");
        return;
      }

      aWishlist.push(oProduct);
      localStorage.setItem(wishlistKey, JSON.stringify(aWishlist));

      MessageToast.show("Added to wishlist ❤️");
    },

    onOpenWishlist: function () {
      UIComponent.getRouterFor(this).navTo("Wishlist");
    },

    // ============== BUY NOW ==============
    onBuyNow: function (oEvent) {
      const oProduct = oEvent.getSource().getParent().getBindingContext().getObject();
      this._openCheckoutDialog(oProduct);
    },

    _openCheckoutDialog: function (oProduct) {

      if (this._checkoutDialog) this._checkoutDialog.destroy();

      const oNameInput = new Input({ placeholder: "Enter your name" });
      const oAddressInput = new Input({ placeholder: "Enter your address" });
      const oPhoneInput = new Input({ placeholder: "Enter your phone (10 digits)" });

      this._checkoutDialog = new Dialog({
        title: "Checkout",
        content: [
          new Text({ text: "Name:" }), oNameInput,
          new Text({ text: "Address:" }), oAddressInput,
          new Text({ text: "Phone:" }), oPhoneInput
        ],
        beginButton: new Button({
          text: "Confirm Order",
          type: "Accept",
          press: () => {
            const name = oNameInput.getValue().trim();
            const address = oAddressInput.getValue().trim();
            const phone = oPhoneInput.getValue().trim();

            let status = "Rejected";
            if (name.length > 2 && address.length > 3 && /^\d{10}$/.test(phone)) {
              status = "Approved";
            }

            this._placeOrder(oProduct, { name, address, phone }, status);
            this._checkoutDialog.close();
          }
        }),
        endButton: new Button({
          text: "Cancel",
          type: "Reject",
          press: () => this._checkoutDialog.close()
        }),
        afterClose: () => this._checkoutDialog.destroy()
      });

      this.getView().addDependent(this._checkoutDialog);
      this._checkoutDialog.open();
    },

    // ============== SAVE ORDER ==============
    _placeOrder: function (oProduct, oCustomerDetails, sStatus) {

      const user = JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
      const keyUser = `orders_${user.email || "guest"}`;

      const allOrders = JSON.parse(localStorage.getItem("orders") || "[]");
      const userOrders = JSON.parse(localStorage.getItem(keyUser) || "[]");

      const newOrder = {
        orderId: Date.now() + Math.floor(Math.random() * 1000),
        productId: oProduct.productId,
        productName: oProduct.name,
        quantity: oProduct.quantity || 1,
        price: oProduct.price || 0,
        customerName: oCustomerDetails.name,
        address: oCustomerDetails.address,
        phone: oCustomerDetails.phone,
        status: sStatus,
        userEmail: user.email,
        createdAt: new Date().toISOString()
      };

      allOrders.push(newOrder);
      userOrders.push(newOrder);

      localStorage.setItem("orders", JSON.stringify(allOrders));
      localStorage.setItem(keyUser, JSON.stringify(userOrders));

      MessageToast.show(
        sStatus === "Approved" ? "Order Approved" : "Order Placed (Pending)"
      );

      sap.ui.getCore().getEventBus().publish("omp", "ordersChanged");

      UIComponent.getRouterFor(this).navTo("OrderPlaced");
    },

    // Navigation
    onOpenCart: function () { UIComponent.getRouterFor(this).navTo("Cart"); },
    onOpenMyOrders: function () { UIComponent.getRouterFor(this).navTo("MyOrders"); },
    
onOpenWishlist: function () {
    UIComponent.getRouterFor(this).navTo("Wishlist");
},
onOpenProfile: function () {
    sap.ui.core.UIComponent.getRouterFor(this).navTo("UserProfile");
},


    onLogout: function () {
      sessionStorage.removeItem("ompLoggedInUser");
      UIComponent.getRouterFor(this).navTo("Login");
      MessageToast.show("Logged out");
    }

  });
});
