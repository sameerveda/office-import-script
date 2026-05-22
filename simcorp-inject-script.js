import {
  groupBy,
  mapValues,
} from "https://unpkg.com/lodash-es@4.18.1/lodash.js";

const sameer = {
  get grids() {
    return init("grids", () =>
      Object.fromEntries(
        Array.from(document.getElementsByTagName("ag-grid-angular"), (t) => [
          t.id,
          ng.getComponent(t),
        ]),
      ),
    );
  },
  get directives() {
    return init("directives", () => {
      const grids = window.sameer.grids;
      const directives = {};

      function getDirectives(id) {
        return Object.fromEntries(
          ng
            .getDirectives(document.getElementById(id))
            .map((t) => [
              Object.getPrototypeOf(t).constructor.name.replace(
                "Directive",
                "",
              ),
              t,
            ]),
        );
      }

      for (const key in grids) {
        Object.defineProperty(directives, key, {
          get() {
            return init(key, () => getDirectives(key), directives);
          },
        });
      }

      return directives;
    });
  },
  get freeCodes() {
    function load() {
      const grid = sameer.grids.MainBlotterGrid;
      const cols = grid.columnDefs.filter((t) => t.cellEditorParams?.freeCode);

      class ColWrap {
        constructor(col) {
          this.col = col;
        }
        focus() {
          grid.api.ensureColumnVisible(this.col.colId);

          grid.api.flashCells({
            rowNodes: grid.api.getRenderedNodes(),
            columns: [this.col.colId],
          });

          console.log(this.col);
        }
      }

      return {
        cols,
        byType: mapValues(
          groupBy(cols, (t) => t.cellEditorParams.freeCode.freeCodeType),
          (t) => t.map((s) => new ColWrap(s)),
        ),
      };
    }

    return init("freeCodes", load);
  },
};

function init(field, valueGet, target = sameer) {
  delete target[field];

  const value = valueGet();
  target[field] = value;
  value.reset = () => init(field, valueGet, target);

  return value;
}

console.log("SAMEER: simcorp-inject-script.js: ", 21);

export default sameer;
