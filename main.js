import { StateMergeManager } from "./stateMergeManager.js";
import * as d3 from "d3";
import { feature, merge } from "topojson-client";
import us from "us-atlas/states-10m.json";

const FIPS_TO_ABBR = {
  "01": "AL",
  "02": "AK",
  "04": "AZ",
  "05": "AR",
  "06": "CA",
  "08": "CO",
  "09": "CT",
  "10": "DE",
  "11": "DC",
  "12": "FL",
  "13": "GA",
  "15": "HI",
  "16": "ID",
  "17": "IL",
  "18": "IN",
  "19": "IA",
  "20": "KS",
  "21": "KY",
  "22": "LA",
  "23": "ME",
  "24": "MD",
  "25": "MA",
  "26": "MI",
  "27": "MN",
  "28": "MS",
  "29": "MO",
  "30": "MT",
  "31": "NE",
  "32": "NV",
  "33": "NH",
  "34": "NJ",
  "35": "NM",
  "36": "NY",
  "37": "NC",
  "38": "ND",
  "39": "OH",
  "40": "OK",
  "41": "OR",
  "42": "PA",
  "44": "RI",
  "45": "SC",
  "46": "SD",
  "47": "TN",
  "48": "TX",
  "49": "UT",
  "50": "VT",
  "51": "VA",
  "53": "WA",
  "54": "WV",
  "55": "WI",
  "56": "WY"
};

function renderUSMap() {
  const container = document.getElementById("map-container");
  if (!container) return null;

  const width = container.clientWidth || 320;
  const height = container.clientHeight || 180;

  const svg = d3
    .select(container)
    .append("svg")
    .attr("id", "us-map")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("preserveAspectRatio", "xMidYMid meet");

  const projection = d3.geoAlbersUsa()
    .translate([width / 2, height / 2])
    .scale(Math.min(width, height) * 1.25);
  const path = d3.geoPath().projection(projection);

  const states = feature(us, us.objects.states).features;

  // Map from state abbreviation to its SVG path element
  const statePathByAbbr = new Map();
  // Map from state abbreviation to its underlying TopoJSON geometry
  const topoGeomByAbbr = new Map();
  us.objects.states.geometries.forEach((geom) => {
    const abbr = FIPS_TO_ABBR[geom.id];
    if (abbr) {
      topoGeomByAbbr.set(abbr, geom);
    }
  });

  const g = svg.append("g").attr("id", "states");
  const mergedLayer = svg.append("g").attr("id", "merged-states");

  const selection = g.selectAll("path")
    .data(states)
    .enter()
    .append("path")
    .attr("class", "state-tile")
    .attr("data-state", (d) => FIPS_TO_ABBR[d.id] || "")
    .attr("d", path)
    .filter((d) => !FIPS_TO_ABBR[d.id])
    .remove();

  selection.each(function (d) {
    const abbr = FIPS_TO_ABBR[d.id];
    if (abbr) {
      statePathByAbbr.set(abbr, this);
    }
  });

  return {
    rootNode: g.node(),
    svg,
    path,
    statePathByAbbr,
    topoGeomByAbbr,
    mergedLayer
  };
}

window.addEventListener("DOMContentLoaded", () => {
  const mapContext = renderUSMap();
  if (!mapContext) return;

  const { rootNode, svg, path, statePathByAbbr, topoGeomByAbbr, mergedLayer } = mapContext;

  const manager = new StateMergeManager(rootNode, {
    onMerge: (a, b, name, groupId) => {
      const geomA = topoGeomByAbbr.get(a);
      const geomB = topoGeomByAbbr.get(b);
      if (!geomA || !geomB) return;

      const mergedGeometry = merge(us, [geomA, geomB]);

      // Remove the original state shapes so their shared border disappears
      const pathA = statePathByAbbr.get(a);
      const pathB = statePathByAbbr.get(b);
      if (pathA) {
        d3.select(pathA).remove();
        statePathByAbbr.delete(a);
      }
      if (pathB) {
        d3.select(pathB).remove();
        statePathByAbbr.delete(b);
      }

      // Draw the new merged state shape
      mergedLayer
        .append("path")
        .attr("class", "state-tile")
        .attr("data-state", name)
        .attr("data-group", groupId)
        .attr("d", path(mergedGeometry));
    }
  });
});