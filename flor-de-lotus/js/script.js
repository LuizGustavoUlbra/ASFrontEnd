/* Interações globais do site Flor de Lótus, sem dependências externas. */
document.addEventListener("DOMContentLoaded", () => {
  const toast = document.querySelector(".toast");

  // Exibe mensagens curtas de confirmação para as ações simuladas.
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2800);
  };

  // Menu responsivo.
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".main-nav");
  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      document.body.classList.toggle("menu-open", isOpen);
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        document.body.classList.remove("menu-open");
      });
    });
  }

  // Anima elementos suavemente quando entram na área visível.
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealElements.forEach((element) => observer.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("visible"));
  }

  // Favoritos: cada coração alterna seu estado visual.
  document.querySelectorAll(".favorite-button").forEach((button) => {
    button.addEventListener("click", () => {
      const isFavorite = button.classList.toggle("active");
      button.textContent = isFavorite ? "♥" : "♡";
      button.setAttribute("aria-pressed", String(isFavorite));
      showToast(isFavorite ? "Produto adicionado aos favoritos." : "Produto removido dos favoritos.");
    });
  });

  // Filtro do catálogo por categoria e leitura opcional da URL.
  const filterButtons = document.querySelectorAll(".filter-button");
  const catalogProducts = document.querySelectorAll("#catalog-grid .product-card");
  const emptyState = document.querySelector(".empty-state");

  const filterCatalog = (filter) => {
    let visibleCount = 0;
    filterButtons.forEach((button) => button.classList.toggle("active", button.dataset.filter === filter));
    catalogProducts.forEach((product) => {
      const shouldShow = filter === "todos" || product.dataset.category === filter;
      product.classList.toggle("is-hidden", !shouldShow);
      if (shouldShow) visibleCount += 1;
    });
    if (emptyState) emptyState.hidden = visibleCount > 0;
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => filterCatalog(button.dataset.filter));
  });

  if (filterButtons.length) {
    const requestedCategory = new URLSearchParams(window.location.search).get("categoria");
    const validCategory = [...filterButtons].some((button) => button.dataset.filter === requestedCategory);
    filterCatalog(validCategory ? requestedCategory : "todos");
  }

  // Seleção de cor e tamanho na página de produto.
  document.querySelectorAll(".color-option").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".color-option").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      const colorName = document.querySelector("#selected-color-name");
      if (colorName) colorName.textContent = button.dataset.color;
    });
  });

  document.querySelectorAll(".size-option").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".size-option").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      const sizeName = document.querySelector("#selected-size-name");
      if (sizeName) sizeName.textContent = button.dataset.size;
    });
  });

  // Galeria: troca a imagem principal ao clicar em uma miniatura.
  const mainProductImage = document.querySelector("#main-product-image");
  document.querySelectorAll(".thumbnail").forEach((thumbnail) => {
    thumbnail.addEventListener("click", () => {
      document.querySelectorAll(".thumbnail").forEach((item) => item.classList.remove("active"));
      thumbnail.classList.add("active");
      if (mainProductImage) {
        mainProductImage.style.opacity = "0";
        window.setTimeout(() => {
          mainProductImage.src = thumbnail.dataset.image;
          mainProductImage.alt = thumbnail.querySelector("img").alt;
          mainProductImage.style.opacity = "1";
        }, 150);
      }
    });
  });

  // Carrinho simulado com contador persistido no navegador.
  let cartItems = Number.parseInt(localStorage.getItem("florLotusCart") || "0", 10);
  const updateCart = () => {
    document.querySelectorAll(".cart-count").forEach((counter) => {
      counter.textContent = String(cartItems);
    });
  };
  updateCart();

  document.querySelectorAll(".add-to-cart").forEach((button) => {
    button.addEventListener("click", () => {
      cartItems += 1;
      localStorage.setItem("florLotusCart", String(cartItems));
      updateCart();
      showToast("Top Power Essential adicionado ao carrinho.");
    });
  });

  document.querySelectorAll(".buy-now").forEach((button) => {
    button.addEventListener("click", () => {
      cartItems += 1;
      localStorage.setItem("florLotusCart", String(cartItems));
      updateCart();
      showToast("Compra simulada. Produto reservado no carrinho.");
    });
  });

  // Formulário de contato: valida campos e apresenta erros próximos à entrada.
  const contactForm = document.querySelector("#contact-form");
  if (contactForm) {
    const fields = {
      name: { element: contactForm.elements.name, message: "Informe seu nome completo." },
      email: { element: contactForm.elements.email, message: "Informe um e-mail válido." },
      subject: { element: contactForm.elements.subject, message: "Escolha o assunto da mensagem." },
      message: { element: contactForm.elements.message, message: "Escreva uma mensagem com pelo menos 10 caracteres." }
    };

    const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const setFieldState = (field, isValid, message) => {
      const wrapper = field.closest(".field");
      wrapper.classList.toggle("invalid", !isValid);
      wrapper.querySelector(".field-error").textContent = isValid ? "" : message;
    };

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const validations = [
        [fields.name, fields.name.element.value.trim().length >= 3],
        [fields.email, isValidEmail(fields.email.element.value.trim())],
        [fields.subject, fields.subject.element.value !== ""],
        [fields.message, fields.message.element.value.trim().length >= 10]
      ];

      validations.forEach(([field, valid]) => setFieldState(field.element, valid, field.message));
      const formIsValid = validations.every(([, valid]) => valid);

      if (formIsValid) {
        contactForm.reset();
        showToast("Mensagem enviada com sucesso. Em breve entraremos em contato.");
      } else {
        const firstInvalid = contactForm.querySelector(".invalid input, .invalid select, .invalid textarea");
        firstInvalid?.focus();
        showToast("Revise os campos destacados para enviar.");
      }
    });

    Object.values(fields).forEach(({ element }) => {
      element.addEventListener("input", () => {
        const wrapper = element.closest(".field");
        if (wrapper.classList.contains("invalid")) {
          wrapper.classList.remove("invalid");
          wrapper.querySelector(".field-error").textContent = "";
        }
      });
    });
  }

  // Formulários de newsletter têm comportamento demonstrativo.
  document.querySelectorAll(".newsletter form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = form.querySelector("input").value.trim();
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        form.reset();
        showToast("E-mail cadastrado. Boas novidades estão a caminho.");
      } else {
        showToast("Digite um e-mail válido para receber novidades.");
      }
    });
  });
});
