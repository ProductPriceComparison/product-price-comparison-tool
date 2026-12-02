"""Product Price Comparison Tool - simple command-line Python version."""

def money(amount):
    return f"PHP {amount:,.2f}"


def main():
    offers = []
    while True:
        print("\nPRODUCT PRICE COMPARISON")
        print("Compare the same product across stores, including delivery fees.")
        print("1. Add price offer  2. Compare offers  3. Search product  4. Remove offer  5. Exit")
        choice = input("Choose an option: ").strip()

        if choice == "1":
            product = input("Product name: ").strip()
            store = input("Store name: ").strip()
            try:
                price = float(input("Product price: PHP "))
                delivery = float(input("Delivery fee (enter 0 if none): PHP ") or "0")
                if not product or not store or price < 0 or delivery < 0:
                    raise ValueError
            except ValueError:
                print("Enter a product, store, and valid non-negative prices.")
                continue
            offers.append({"product": product, "store": store, "price": price, "delivery": delivery})
            print(f"Added offer. Total including delivery: {money(price + delivery)}")

        elif choice in ("2", "3"):
            term = ""
            if choice == "3":
                term = input("Search product name: ").strip().lower()
            matching = [offer for offer in offers if term in offer["product"].lower()]
            if not matching:
                print("No matching price offers yet.")
                continue
            grouped = {}
            for offer in matching:
                grouped.setdefault(offer["product"].strip().lower(), []).append(offer)
            for product_offers in grouped.values():
                product_offers.sort(key=lambda offer: offer["price"] + offer["delivery"])
                print(f"\n{product_offers[0]['product']}")
                for index, offer in enumerate(product_offers, 1):
                    total = offer["price"] + offer["delivery"]
                    label = "  BEST TOTAL" if index == 1 else ""
                    print(f"{index}. {offer['store']} — item {money(offer['price'])} + delivery {money(offer['delivery'])} = {money(total)}{label}")

        elif choice == "4":
            if not offers:
                print("There are no offers to remove.")
                continue
            for index, offer in enumerate(offers, 1):
                total = offer["price"] + offer["delivery"]
                print(f"{index}. {offer['product']} at {offer['store']} — {money(total)} total")
            try:
                number = int(input("Offer number to remove: "))
                removed = offers.pop(number - 1)
                print(f"Removed {removed['product']} offer from {removed['store']}.")
            except (ValueError, IndexError):
                print("That offer number is not in the list.")

        elif choice == "5":
            print("Goodbye!")
            break
        else:
            print("Choose a number from 1 to 5.")


if __name__ == "__main__":
    main()
