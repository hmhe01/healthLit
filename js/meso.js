//var colors_topic = ["white", "#82aadb", "#82d8db", "#547dbd", "#f1d6db", "#e697a3", "#cdcdcd"];
var colors_topic = ["#013a77", "#82aadb", "#82d8db", "#547dbd", "#f1d6db", "#e697a3", "#cdcdcd"];

var color_bar_bg = "black"; //""#a8cee1";
var color_bar_ft = "black"; //"#df9279";
var color_relation_hover = "#13F8E1";
var color_relation_selected = "#6f58de";

var compare_color_a = "#46b4ff";
var compare_color_b = "#9c88f5";
var compare_color_other = "#cdcdcd";
var compare_color_hover = "#2b376d";
var compare_color_topic_bg = "#6f58de";
var compare_color_topic_highlight = "#d35ef8";
var compare_color_topic_text = "#fff";
var compare_color_button = "#9cdbff";
var compare_color_topic_normal_bg = "transparent";
var compare_color_topic_normal_text = "#6f58de";
var compare_color_topic_highlight_bg = "#6f58de";
var compare_color_topic_highlight_text = "#fff";

var opacity_bg = 0.1;

var data = {};          // data required for overview
var keywords_init = [];

var start_year = 2015;
var end_year = 2019;


let url = "http://bdbe.cn/bioservice/pubmed/auaf_relation?year=5"

/**
* Fetch institution-author relation data and render meso-level view.
* */

$.ajax({
    type: "GET",
    url: url, 
    dataType: "json",
    contentType: "application/json",
    context: document.body,
    async: false,

    success: function (data) {
        if (data.code === 200) {
            vis_data = data.data;
            console.log(vis_data);
            af_au_relation(vis_data, "relation");

        } else {
            alert(data.code)
        }
    }
})
