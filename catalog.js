const productsList = document.querySelector(".products-list");

if (productsList) {
    const searchInput = document.querySelector("#catalog-search");
    const brandSelect = document.querySelector("#catalog-brand");
    const sortSelect = document.querySelector("#catalog-sort");
    const statusText = document.querySelector("#catalog-status");
    const emptyMessage = document.querySelector("#catalog-empty");

    const items = Array.from(productsList.querySelectorAll(".product")).map((el, index) => {
        const title = el.querySelector("h3")?.textContent?.trim() ?? "";
        const brandParagraph = el.querySelector("p:not(.price):not(.installment)");
        const brand = brandParagraph
            ? brandParagraph.textContent.replace(/Marca:\s*/i, "").trim()
            : "";
        const priceAttr = el.querySelector(".price data")?.getAttribute("value");
        const price = Number(priceAttr) || 0;

        return {
            el,
            index,
            title,
            titleLower: title.toLocaleLowerCase("pt-BR"),
            brand,
            brandLower: brand.toLocaleLowerCase("pt-BR"),
            price,
        };
    });

    if (brandSelect) {
        const uniqueBrands = Array.from(new Set(items.map((item) => item.brand).filter(Boolean)))
            .toSorted((a, b) => a.localeCompare(b, "pt-BR"));

        uniqueBrands.forEach((brand) => {
            const option = document.createElement("option");
            option.value = brand;
            option.textContent = brand;
            brandSelect.append(option);
        });
    }

    function reorderNodes(container, orderedElements) {
        const move = Object.hasOwn(Element.prototype, "moveBefore")
            ? (node) => container.moveBefore(node, null)
            : (node) => container.append(node);

        for (const node of orderedElements) {
            move(node);
        }
    }

    function getSortLabel(sortValue) {
        switch (sortValue) {
            case "price-asc":
                return "ordenado por menor preço";
            case "price-desc":
                return "ordenado por maior preço";
            default:
                return "ordem padrão";
        }
    }

    function applyCatalogControls(animate = false) {
        const query = (searchInput?.value ?? "").trim().toLocaleLowerCase("pt-BR");
        const selectedBrand = (brandSelect?.value ?? "").trim().toLocaleLowerCase("pt-BR");
        const sortValue = sortSelect?.value ?? "default";

        const sortedItems = items.toSorted((a, b) => {
            if (sortValue === "price-asc") return a.price - b.price;
            if (sortValue === "price-desc") return b.price - a.price;
            return a.index - b.index;
        });

        let visibleCount = 0;

        sortedItems.forEach((item) => {
            const matchesQuery =
                query === "" ||
                item.titleLower.includes(query) ||
                item.brandLower.includes(query);
            const matchesBrand = selectedBrand === "" || item.brandLower === selectedBrand;
            const isVisible = matchesQuery && matchesBrand;

            item.el.hidden = !isVisible;
            if (isVisible) {
                visibleCount += 1;
            }
        });

        const orderedElements = sortedItems.map((item) => item.el);
        const updateDom = () => reorderNodes(productsList, orderedElements);

        if (animate && productsList.startViewTransition) {
            productsList.startViewTransition(updateDom);
        } else if (animate && document.startViewTransition) {
            document.startViewTransition(updateDom);
        } else {
            updateDom();
        }

        if (emptyMessage) {
            emptyMessage.hidden = visibleCount > 0;
        }

        if (statusText) {
            const itemWord = visibleCount === 1 ? "produto encontrado" : "produtos encontrados";
            statusText.textContent = `${visibleCount} ${itemWord} (${getSortLabel(sortValue)}).`;
        }
    }

    searchInput?.addEventListener("input", () => applyCatalogControls(true));
    brandSelect?.addEventListener("change", () => applyCatalogControls(true));
    sortSelect?.addEventListener("change", () => applyCatalogControls(true));
    applyCatalogControls(false);
}
