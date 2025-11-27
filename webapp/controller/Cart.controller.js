sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/m/Dialog",
  "sap/m/Button",
  "sap/m/Input",
  "sap/m/Label",
  "sap/m/MessageToast",
  "sap/ui/model/json/JSONModel",
  "sap/ui/core/UIComponent"
], function (Controller, Dialog, Button, Input, Label, MessageToast, JSONModel, UIComponent) {
  "use strict";

  return Controller.extend("omp.ompui.controller.Cart", {

    onInit: function () {
      if (!this.getView().getModel()) {
        this.getView().setModel(new JSONModel({}));
      }

      this._loadCart();
      sap.ui.getCore().getEventBus().subscribe("omp", "cartChanged", this._loadCart, this);
    },

    _getUser: function () {
      return JSON.parse(sessionStorage.getItem("ompLoggedInUser") || "{}");
    },

    _getCartKey: function () {
      const user = this._getUser();
      return "cart_" + (user.email || "guest");
    },

    _loadCart: function () {
      const cartKey = this._getCartKey();
      let cart = JSON.parse(localStorage.getItem(cartKey) || "[]");

      const merged = {};
      cart.forEach(item => {
        const id = item.productId;
        if (!merged[id]) {
          merged[id] = Object.assign({}, item);
          merged[id].quantity = item.quantity || 1;
        } else {
          merged[id].quantity += item.quantity || 1;
        }
      });

      const finalCart = Object.values(merged);
      const total = finalCart.reduce((t, i) => t + (i.price * (i.quantity || 0)), 0);

      this.getView().getModel().setProperty("/cartItems", finalCart);
      this.getView().getModel().setProperty("/cartTotal", total);

      sap.ui.getCore().getEventBus().publish("omp", "cartChanged");
    },

    onRemoveItem: function (oEvent) {
      const cartKey = this._getCartKey();
      const model = this.getView().getModel();
      let cart = model.getProperty("/cartItems") || [];

      const item = oEvent.getSource().getBindingContext().getObject();
      cart = cart.filter(i => i.productId !== item.productId);

      localStorage.setItem(cartKey, JSON.stringify(cart));
      this._loadCart();

      MessageToast.show("Item removed from cart");
    },

    onIncrease: function (oEvent) {
      const cartKey = this._getCartKey();
      let cartStored = JSON.parse(localStorage.getItem(cartKey) || "[]");

      const itemCtx = oEvent.getSource().getParent().getBindingContext();
      const item = itemCtx.getObject();

      const index = cartStored.findIndex(i => i.productId === item.productId);
      if (index !== -1) {
        cartStored[index].quantity = (cartStored[index].quantity || 1) + 1;
      } else {
        cartStored.push(Object.assign({}, item, { quantity: 1 }));
      }

      localStorage.setItem(cartKey, JSON.stringify(cartStored));
      this._loadCart();

      MessageToast.show("Quantity increased");
    },

    onDecrease: function (oEvent) {
      const cartKey = this._getCartKey();
      let cartStored = JSON.parse(localStorage.getItem(cartKey) || "[]");

      const itemCtx = oEvent.getSource().getParent().getBindingContext();
      const item = itemCtx.getObject();

      const index = cartStored.findIndex(i => i.productId === item.productId);
      if (index !== -1) {
        cartStored[index].quantity = (cartStored[index].quantity || 1) - 1;
        if (cartStored[index].quantity <= 0) {
          cartStored.splice(index, 1);
        }
      }

      localStorage.setItem(cartKey, JSON.stringify(cartStored));
      this._loadCart();

      MessageToast.show("Quantity updated");
    },

    // CART CHECKOUT
    onBuyNow: function () {
      const model = this.getView().getModel();
      const cart = model.getProperty("/cartItems") || [];
      if (!cart.length) {
        MessageToast.show("Your cart is empty");
        return;
      }

      if (!this._checkoutDialog) {
        this._checkoutDialog = new Dialog({
          title: "Checkout",
          content: [
            new Label({ text: "Full Name" }),
            new Input("custName", { placeholder: "Enter name" }),

            new Label({ text: "Phone Number" }),
            new Input("custPhone", { type: "Tel", placeholder: "Enter phone number" }),

            new Label({ text: "Address" }),
            new Input("custAddress", { placeholder: "Enter address" })
          ],
          beginButton: new Button({
            text: "Place Order",
            press: () => {
              const name = sap.ui.getCore().byId("custName").getValue().trim();
              const phone = sap.ui.getCore().byId("custPhone").getValue().trim();
              const addr = sap.ui.getCore().byId("custAddress").getValue().trim();

              if (!name || !phone || !addr) {
                MessageToast.show("Please fill all details");
                return;
              }

              this._placeOrders(name, phone, addr);
              this._checkoutDialog.close();
            }
          }),
          endButton: new Button({ text: "Cancel", press: () => this._checkoutDialog.close() }),
          afterClose: () => {
            sap.ui.getCore().byId("custName").setValue("");
            sap.ui.getCore().byId("custPhone").setValue("");
            sap.ui.getCore().byId("custAddress").setValue("");
          }
        });

        this.getView().addDependent(this._checkoutDialog);
      }

      this._checkoutDialog.open();
    },

    // PLACE ORDERS — SAME VALIDATION AS BUY NOW
    _placeOrders: function (name, phone, address) {
      const user = this._getUser();
      const cartKey = this._getCartKey();
      const orderKeyUser = "orders_" + (user.email || "guest");

      const model = this.getView().getModel();
      const cart = model.getProperty("/cartItems") || [];

      const empOrders = JSON.parse(localStorage.getItem("orders") || "[]");
      const userOrders = JSON.parse(localStorage.getItem(orderKeyUser) || "[]");

      // VALIDATION MATCHING BuyNow
      let status = "Rejected";
      if (name.length > 2 && address.length > 3 && /^\d{10}$/.test(phone)) {
        status = "Approved";
      }

      cart.forEach(item => {
        const order = {
          orderId: Date.now() + Math.floor(Math.random() * 1000),
          productId: item.productId,
          productName: item.name,
          customerName: name,
          customerPhone: phone,
          shippingAddress: address,
          status: status,
          quantity: item.quantity,
          price: item.price,
          userEmail: user.email,
          createdAt: new Date().toISOString()
        };

        userOrders.push(order);
        empOrders.push(order);
      });

      localStorage.setItem(orderKeyUser, JSON.stringify(userOrders));
      localStorage.setItem("orders", JSON.stringify(empOrders));

      localStorage.removeItem(cartKey);
      this._loadCart();

      MessageToast.show(status === "Approved" ? "Order Approved" : "Order Rejected");

      sap.ui.getCore().getEventBus().publish("omp", "ordersChanged");

      UIComponent.getRouterFor(this).navTo("OrderPlaced");
    }

  });
});
