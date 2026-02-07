export class StateMergeManager {
  constructor(rootEl, options = {}) {
    this.rootEl = rootEl;
    this.tiles = Array.from(
      rootEl.querySelectorAll(".state-tile")
    );
    this.onMerge = options.onMerge || null;
    this.selected = [];
    this.groups = [];
    this.mergeButton = document.getElementById("merge-button");
    this.selectionLabel = document.getElementById("selection-label");
    this.mergedList = document.getElementById("merged-list");

    this._bindEvents();
    this._updateSelectionLabel();
  }

  _bindEvents() {
    this.tiles.forEach((tile) => {
      tile.addEventListener("click", () => this.toggleTile(tile));
    });

    this.mergeButton.addEventListener("click", () => this.mergeSelected());
  }

  toggleTile(tile) {
    const id = tile.dataset.state;
    const idx = this.selected.indexOf(id);

    if (idx >= 0) {
      this.selected.splice(idx, 1);
      tile.dataset.selected = "false";
    } else {
      if (this.selected.length === 2) {
        const removedId = this.selected.shift();
        const removedTile = this.tiles.find(
          (t) => t.dataset.state === removedId
        );
        if (removedTile) removedTile.dataset.selected = "false";
      }
      this.selected.push(id);
      tile.dataset.selected = "true";
    }

    this._updateSelectionLabel();
    this._updateMergeButton();
  }

  _updateSelectionLabel() {
    if (this.selected.length === 0) {
      this.selectionLabel.textContent = "Tap two states to combine them.";
    } else if (this.selected.length === 1) {
      this.selectionLabel.textContent = `Selected: ${this.selected[0]}`;
    } else {
      this.selectionLabel.textContent = `Selected: ${this.selected[0]} + ${this.selected[1]}`;
    }
  }

  _updateMergeButton() {
    this.mergeButton.disabled = this.selected.length !== 2;
  }

  mergeSelected() {
    if (this.selected.length !== 2) return;
    const [a, b] = this.selected;

    const defaultName = `${a}-${b}`;
    const name = window.prompt(
      `Name for the new state combining ${a} and ${b}:`,
      defaultName
    );
    if (!name) return;

    const groupId = `G${this.groups.length + 1}`;
    this.groups.push({ id: groupId, name, states: [a, b] });

    // Mark tiles
    this.tiles.forEach((tile) => {
      const id = tile.dataset.state;
      if (id === a || id === b) {
        tile.dataset.group = groupId;
      }
      tile.dataset.selected = "false";
    });

    if (this.onMerge) {
      this.onMerge(a, b, name, groupId);
    }

    this.selected = [];
    this._updateSelectionLabel();
    this._updateMergeButton();
    this._renderGroups();
  }

  _renderGroups() {
    this.mergedList.innerHTML = "";
    this.groups.forEach((group) => {
      const chip = document.createElement("div");
      chip.className = "merged-chip";

      const title = document.createElement("div");
      title.className = "merged-chip-title";
      title.textContent = group.name;

      const states = document.createElement("div");
      states.className = "merged-chip-states";
      states.textContent = group.states.join(" + ");

      chip.appendChild(title);
      chip.appendChild(states);
      this.mergedList.appendChild(chip);
    });
  }
}