(function () {
  const outfitLayerOrder = ["shoes", "pants", "top", "jacket"];
  const defaultCharacterImage = "assets/character/girl.png";

  let currentScene = null;
  let currentCategory = null;
  let currentOutfit = {
    jacket: null,
    top: null,
    pants: null,
    shoes: null
  };

  const gameData = {
    scenes: Array.isArray(window.NDP_SCENES) ? window.NDP_SCENES : [],
    categories: Array.isArray(window.NDP_CATEGORIES) ? window.NDP_CATEGORIES : [],
    items: Array.isArray(window.NDP_ITEMS) ? window.NDP_ITEMS : []
  };

  const elements = {
    stage: document.querySelector("#stage"),
    characterImage: document.querySelector("#characterImage"),
    categoryTabs: document.querySelector("#categoryTabs"),
    itemGrid: document.querySelector("#itemGrid"),
    sceneList: document.querySelector("#sceneList"),
    sceneName: document.querySelector("#sceneName"),
    outfitName: document.querySelector("#outfitName"),
    resetButton: document.querySelector("#resetButton"),
    errorPanel: document.querySelector("#errorPanel"),
    errorMessage: document.querySelector("#errorMessage"),
    outfitLayers: {
      shoes: document.querySelector("#layerShoes"),
      pants: document.querySelector("#layerPants"),
      top: document.querySelector("#layerTop"),
      jacket: document.querySelector("#layerJacket")
    }
  };

  function setError(message) {
    const normalizedMessage = message || "";
    if (elements.errorMessage) {
      elements.errorMessage.textContent = normalizedMessage;
    }

    if (elements.errorPanel) {
      elements.errorPanel.hidden = normalizedMessage.length === 0;
    }
  }

  function syncPublicState() {
    window.NDP_STATE = {
      currentScene,
      currentCategory,
      currentOutfit: { ...currentOutfit }
    };
  }

  function getCategory(categoryId) {
    return gameData.categories.find((category) => category.id === categoryId);
  }

  function getScene(sceneId) {
    return gameData.scenes.find((scene) => scene.id === sceneId);
  }

  function getItem(itemId) {
    return gameData.items.find((item) => item.id === itemId);
  }

  function getItemsByCategory(categoryId) {
    return gameData.items.filter((item) => item.category === categoryId);
  }

  function getDefaultItem(categoryId) {
    return (
      gameData.items.find((item) => item.category === categoryId && item.isDefault) ||
      gameData.items.find((item) => item.category === categoryId) ||
      null
    );
  }

  function preloadImage(src) {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
      image.src = src;
    });
  }

  function createFallback(label) {
    const fallback = document.createElement("div");
    fallback.className = "asset-fallback";
    fallback.textContent = label;
    return fallback;
  }

  function validateData() {
    const missingDom = Object.entries(elements)
      .filter(([key, element]) => key !== "errorMessage" && key !== "errorPanel" && key !== "outfitLayers" && !element)
      .map(([key]) => key);
    const missingLayers = outfitLayerOrder.filter((categoryId) => !elements.outfitLayers[categoryId]);
    const expectedCategories = ["jacket", "top", "pants", "shoes"];
    const extraCategories = gameData.categories
      .map((category) => category.id)
      .filter((categoryId) => !expectedCategories.includes(categoryId));
    const missingCategories = expectedCategories.filter((categoryId) => !getCategory(categoryId));
    const invalidItems = gameData.items.filter((item) => !expectedCategories.includes(item.category));
    const categoriesWithoutTwoItems = expectedCategories.filter((categoryId) => getItemsByCategory(categoryId).length !== 2);

    if (missingDom.length > 0 || missingLayers.length > 0) {
      setError(`頁面結構缺少必要節點：${missingDom.concat(missingLayers).join("、")}`);
      return false;
    }

    if (gameData.scenes.length !== 4) {
      setError("背景資料應包含 4 個場景。");
      return false;
    }

    if (missingCategories.length > 0 || extraCategories.length > 0 || invalidItems.length > 0) {
      setError("換裝資料不是簡化版四分類，請確認 data/items.js。");
      return false;
    }

    if (categoriesWithoutTwoItems.length > 0) {
      setError(`每個分類必須有 2 個選項：${categoriesWithoutTwoItems.join("、")}`);
      return false;
    }

    return true;
  }

  function buildDefaultOutfit() {
    currentOutfit = {
      jacket: getDefaultItem("jacket")?.id || null,
      top: getDefaultItem("top")?.id || null,
      pants: getDefaultItem("pants")?.id || null,
      shoes: getDefaultItem("shoes")?.id || null
    };
  }

  function renderSceneButtons() {
    elements.sceneList.innerHTML = "";

    gameData.scenes.forEach((scene) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "scene-button";
      button.dataset.scene = scene.id;
      button.setAttribute("aria-pressed", String(scene.id === currentScene));
      button.style.setProperty("--scene-image", `url("${scene.image}")`);
      if (scene.id === currentScene) {
        button.classList.add("is-selected");
      }

      const label = document.createElement("span");
      label.textContent = scene.label || scene.name;
      button.appendChild(label);
      button.addEventListener("click", () => selectScene(scene.id));
      elements.sceneList.appendChild(button);
    });
  }

  function renderCategoryButtons() {
    elements.categoryTabs.innerHTML = "";

    gameData.categories.forEach((category) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "tab-button";
      button.dataset.category = category.id;
      button.textContent = category.label;
      button.setAttribute("aria-pressed", String(category.id === currentCategory));
      if (category.id === currentCategory) {
        button.classList.add("is-active");
      }

      button.addEventListener("click", () => selectCategory(category.id));
      elements.categoryTabs.appendChild(button);
    });
  }

  function createPreviewImage(item) {
    const image = document.createElement("img");
    image.className = "preview-image";
    image.src = item.image;
    image.alt = item.name;
    image.draggable = false;
    image.addEventListener(
      "error",
      () => {
        image.replaceWith(createFallback("素材載入失敗"));
        setError(`素材載入失敗：${item.image}`);
      },
      { once: true }
    );
    return image;
  }

  function renderItemButtons() {
    elements.itemGrid.innerHTML = "";

    getItemsByCategory(currentCategory).forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "item-card";
      button.dataset.item = item.id;
      button.setAttribute("aria-pressed", String(currentOutfit[item.category] === item.id));
      if (currentOutfit[item.category] === item.id) {
        button.classList.add("is-selected");
      }

      const preview = document.createElement("span");
      preview.className = "item-preview";
      preview.appendChild(createPreviewImage(item));

      const name = document.createElement("strong");
      name.textContent = item.name;

      const state = document.createElement("span");
      state.className = "item-state";
      state.textContent = currentOutfit[item.category] === item.id ? "EQUIPPED" : "";

      button.append(preview, name, state);
      button.addEventListener("click", () => selectItem(item.id));
      elements.itemGrid.appendChild(button);
    });
  }

  function setLayerImage(categoryId, item) {
    const layer = elements.outfitLayers[categoryId];
    if (!layer) {
      return;
    }

    if (!item) {
      layer.removeAttribute("src");
      layer.alt = "";
      layer.hidden = true;
      return;
    }

    layer.hidden = false;
    layer.alt = item.name;
    layer.onerror = () => {
      layer.hidden = true;
      setError(`素材載入失敗：${item.image}`);
    };
    layer.onload = () => {
      layer.hidden = false;
    };
    layer.src = item.image;
  }

  function renderOutfitLayers() {
    outfitLayerOrder.forEach((categoryId) => {
      setLayerImage(categoryId, getItem(currentOutfit[categoryId]));
    });
  }

  function renderStatus() {
    const scene = getScene(currentScene);
    const category = getCategory(currentCategory);
    const selectedItem = getItem(currentOutfit[currentCategory]);
    const outfitText = outfitLayerOrder
      .map((categoryId) => getItem(currentOutfit[categoryId]))
      .filter(Boolean)
      .map((item) => item.name)
      .join(" / ");

    elements.sceneName.textContent = `場景：${scene ? scene.name : "未選擇"}`;
    elements.outfitName.textContent = `分類：${category ? category.label : "未選擇"}｜已裝備：${outfitText || selectedItem?.name || "未選擇"}`;
    syncPublicState();
  }

  function render() {
    renderSceneButtons();
    renderCategoryButtons();
    renderItemButtons();
    renderOutfitLayers();
    renderStatus();
  }

  async function applySceneBackground(sceneId) {
    const scene = getScene(sceneId);
    if (!scene) {
      setError("找不到指定背景。");
      return;
    }

    const loaded = await preloadImage(scene.image);
    if (!loaded) {
      elements.stage.style.removeProperty("--scene-image");
      setError(`背景載入失敗：${scene.image}`);
      return;
    }

    elements.stage.style.setProperty("--scene-image", `url("${scene.image}")`);
    setError("");
  }

  async function loadCharacterImage() {
    if (!elements.characterImage) {
      return;
    }

    const loaded = await preloadImage(defaultCharacterImage);
    if (!loaded) {
      elements.characterImage.hidden = true;
      setError(`人物素材載入失敗：${defaultCharacterImage}`);
      return;
    }

    elements.characterImage.hidden = false;
    elements.characterImage.src = defaultCharacterImage;
  }

  function selectScene(sceneId) {
    currentScene = sceneId;
    applySceneBackground(sceneId);
    renderSceneButtons();
    renderStatus();
  }

  function selectCategory(categoryId) {
    currentCategory = categoryId;
    renderCategoryButtons();
    renderItemButtons();
    renderStatus();
  }

  function selectItem(itemId) {
    const item = getItem(itemId);
    if (!item) {
      setError("找不到指定服裝選項。");
      return;
    }

    currentOutfit[item.category] = item.id;
    setLayerImage(item.category, item);
    renderItemButtons();
    renderStatus();
  }

  function resetGame() {
    currentScene = gameData.scenes[0].id;
    currentCategory = gameData.categories[0].id;
    buildDefaultOutfit();
    applySceneBackground(currentScene);
    render();
  }

  function initGame() {
    if (!validateData()) {
      return;
    }

    currentScene = gameData.scenes[0].id;
    currentCategory = gameData.categories[0].id;
    buildDefaultOutfit();
    loadCharacterImage();

    elements.resetButton.addEventListener("click", resetGame);
    applySceneBackground(currentScene);
    render();
  }

  initGame();
})();
