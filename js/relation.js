/**
 * Relation view between institutions (af) and authors (au).
 * Original implementation by the project team in 2019, extended with
 * basic data analysis for the meso-level view.
 */
function af_au_relation(data,id){
        // Remove any previous SVG
        d3.select("#"+id).select("svg").remove();

        // Convert raw data into af/au node lists and edge list
        let afList = [];
        let auList = [];
        let afIndex = 0;
        let auIndex = 0;
        let au_af_list = [];
        function getIndex(entityList, entityName){
            for(let i=0; i<entityList.length; i++){
                if(entityList[i].name == entityName){
                    return i
                }
            }
            return -1
        }
        for(let i=0; i<data.length; i++){
            // institution node
            afList.push({
                "af_id": afList.length,
                "name": data[i].name,
                "number_of_papers": data[i].count
            })
            // author nodes
            for(let j=0; j<data[i]["author"].length; j++){
                auIndex = getIndex(auList, data[i]["author"][j].name);
                if(auIndex === -1){
                    // new author node
                    auList.push({
                        "au_id": auList.length,
                        "name": data[i]["author"][j].name,
                        "number_of_papers": data[i]["author"][j].count
                    })
                }else{
                    auList[auIndex].number_of_papers += data[i]["author"][j].count
                }
            }
        }

        // au af 关系数据
        afList.sort((a, b) => b.number_of_papers - a.number_of_papers);
        auList.sort((a, b) => b.number_of_papers - a.number_of_papers);

        let auTOP100 = auList.slice(0,100);
        let afTOP100 = afList.slice(0,100);
        console.log(auTOP100 ,afTOP100)
        for(let i=0; i<data.length; i++){
            afIndex = getIndex(afTOP100, data[i].name)
            if(afIndex != -1){
                for(let j=0; j<data[i]["author"].length; j++){
                    auIndex = getIndex(auTOP100, data[i]["author"][j].name)
                    if(auIndex != -1){
                        au_af_list.push({
                            "au_id": auTOP100[auIndex].au_id,
                            "au_name": auTOP100[auIndex].name,
                            "af_id": afTOP100[afIndex].af_id,
                            "af_name": afTOP100[afIndex].name,
                            "papers": data[i]["author"][j].count
                        })
                    }
                }
            }
        }
        draw_relation(id, {
            "au": auTOP100,
            "af": afTOP100,
            "au_af": au_af_list
        });

}

function draw_relation(div_id, data) {
    console.log(data)
    let i_af_current = 0,
        i_af_max = 0,
        i_au_current = 0,
        i_au_max = 0;

    let selected_type = "",
        selected_id = "";           // 选择的单位 id 或 作者 id
    // 记录当前选择的排序依据
    // papers, topic_0
    const af_sort = "number_of_papers";
    const au_sort = "number_of_papers";

    // 记录对比的数据集：名字列表，id 列表
    const compare_af = false;     // true: 对比单位；false: 对比人
    const af_id_a = false;        // 对比单位时为 box_a 中的单位 id, 整型
    const af_id_b = false;        // 对比单位时为 box_b 中的单位 id, 整型
    let name_box_a = [];        // 对比时 box_a 中的的人名列表
    let name_box_b = [];        // 对比时 box_b 中的的人名列表
    let id_box_a = [];          // 对比时 box_a 中的的 id 列表
    let id_box_b = [];          // 对比时 box_a 中的的 id 列表

    let bottom_margin = 2.5

    let select_af_id = ''//机构
    let select_au_id = ''//学者
    // au 排序
    function sort_by_number_of_papers(au_list) {
        return au_list.sort(function (a, b) {
            return b.number_of_papers - a.number_of_papers;
        });
    }

    // 获取单位、作者列表下标
    function get_au_index(data_au, id) {
        for (let i = 0; i < data_au.length; i++) {
            if (data_au[i]["au_id"] == id) {
                return i
            }
        }
        return -1;
    }

    function get_af_index(data_af, id) {
        for (let i = 0; i < data_af.length; i++) {
            if (data_af[i]["af_id"] == id) {
                return i
            }
        }
        return -1;
    }
    if (typeof d3v4 == 'undefined')
        d3v4 = d3;
    let data_au = JSON.parse(JSON.stringify(data.au));
    let data_af = JSON.parse(JSON.stringify(data.af));
    const data_au_af = JSON.parse(JSON.stringify(data.au_af));

    data_au = eval("sort_by_" + au_sort + "(data_au)");
    for (let i = 0; i < data_au.length; i++) {
        data_au[i].index = i + 1;
    }
    data_af = eval("sort_by_" + af_sort + "(data_af)");
    //sort_by_number_of_papers(data_af)
    for (let i = 0; i < data_af.length; i++) {
        data_af[i].index = i + 1;
    }
    // 状态变量初始化
    const n_af_show = data_af.length; // 100个  机构
    const n_au_show = data_au.length; // 100个  学者
    i_af_current = 0;
    i_au_current = 0;
    i_af_max = parseInt(data_af.length / n_af_show);
    if (data_af.length % n_af_show != 0) {
        i_af_max += 1;
    }
    i_au_max = parseInt(data_au.length / n_au_show);
    if (data_au.length % n_au_show != 0) {
        i_au_max += 1;
    }
    selected_id = "";
    name_box_a = [];
    name_box_b = [];
    id_box_a = [];
    id_box_b = [];
    //只有一个问题，就是整个svg 高度的计算和，单个的关系
    // 整体布局配置
    // 获取宽度 1132
    // 工作，造数据，写一百个对象出来
    const svg_width = document.getElementById(div_id).clientWidth - 10;
    //const svg_width = 1132;
    // 获取高度 862 基于这个高度在计算
    const svg_height = document.getElementById(div_id).clientHeight * 5;
    //const svg_height = 862;
    const svg = d3v4.select('#' + div_id).append('svg')
        .attr('width', "100%")
        //.attr('height', svg_height)
        .attr('viewBox',`0,0,${svg_width},${svg_height}`)
        .attr("preserveAspectRatio","xMaxYMin meet");

    let margin = {
        /*   top: svg_height * 0.08,
           bottom: svg_height * 0.0050,  */
        top: 0,
        bottom: 0,
        left: 0,
        right: 0
    };


    // 上下翻页配置
    let arrow_label_width = 0;
    let line_stroke_width = 16;      // 折叠部分线条的粗细

    // 列表配置
    let scale_padding = 0.15;        // 行间距
    let ele_margin = svg_width * 0.01;     // 元素间距
    let margin_af_au = svg_width * 0.06;    // 列表间距

    let anchor_r = 4;           // anchor 的半径

    let margin_af_au_num = -svg_width * 0.01;    // 学者的外边距
    let margin_af_au_side = -svg_width * 0.01;    // 学者的外边距

    let colors = colors_topic;

    let text_height = 26;       // 字体高度，css 中设置为 16px 字体
    let au_height = 45;       //


    let bar_width = svg_width * 0.15;        // 条形图柱子最大长度
    let bar_height = svg_height * (0.043 / 5);             // 条形图柱子粗细【高度】减少五倍

    // 机构属性配置
    let af_name_width = svg_width * 0.25;
    let af_name_width_start = svg_width * 0.25;
    let af_name_width_startRectangle = svg_width * 0.25;
    let af_name_width_startOriginal = svg_width * 0.25;
    //名字长度
    let af_name_length = 40;
    let af_width = af_name_width + bar_width + ele_margin * 2 + anchor_r;

    // 作者属性配置
    let au_name_width = svg_width * 0.17;
    let au_name_length = 40;
    let au_width = au_name_width + bar_width + ele_margin * 2 + anchor_r;


    // g 的位移
    let trans_x_af = svg_width * 0.18;
    let trans_x_au = trans_x_af + af_width + margin_af_au;
    //let trans_y_af = trans_y_au = margin.top;
    let trans_y_af = trans_y_au = margin.top;
    let trans_y_af_height = svg_height * 0.043;             // 条形图柱子粗细【高度】减少五倍


    // 交互相关配置
    // let highlight_color = "#ed4a09";
    let highlight_color = color_relation_hover;
    let highlight_stroke_width = 1;
    let highlight_opacity = 1;

    let selected_color = color_relation_selected;


    let normal_color = "transparent";
    let normal_stroke_width = 0;
    let normal_opacity = 0.5;

    let light_opacity = 0.05;


    // 创建主画布
    let gMain = svg.append('g')
        .classed('g-main', true);

    // ***************** 创建 affiliation 组 *****************
    let trans_str = "translate(" + trans_x_af + "," + trans_y_af + ")";
    gMain.append("g")
        .classed("af", true)
        .attr("transform", trans_str)
        .attr("id", "af");
    /**
     * 绘制 机构
     * */
    draw_af(data_af);


    // ***************** 创建 author 组 *****************
    trans_str = "translate(" + trans_x_au + "," + trans_y_au + ")";
    gMain.append("g")
        .classed("au", true)
        .attr("transform", trans_str)
        .attr("id", "au");
    /**
     * 绘制 学者
     * */
    draw_au(data_au);


    // ***************** 创建 au_af_link 组 *****************
    gMain.append("g")
        .classed('link', true)
        .attr("id", "link");
    /**
     * 绘制线条
     * data_au_af 链接方式
     * data_au 学者数据
     * data_af 机构数据
     * */
    draw_au_af_link(data_au_af, data_au, data_af);
    /**
     * 绘制 机构
     * */
    function draw_af(af_list) {
        let trans_x_name = 0;
        let trans_x_bar = trans_x_name + af_name_width + ele_margin;
        let breadth = svg_width * 0.13// 宽度
        let trans_x_anchor = trans_x_bar + bar_width + ele_margin + anchor_r;
        //let data = af_list.slice(n_af_show * i_af_current, n_af_show * (i_af_current + 1));
        let data = af_list
        let scale_start = i_af_current * line_stroke_width;
        let scale_end = scale_start + svg_height - margin.top - margin.bottom - i_af_current * line_stroke_width - (i_af_max - i_af_current - 1) * line_stroke_width;
        let line_width = af_width - arrow_label_width;
        // 修改这个渲染方法
        /*     let y = d3.scaleBand()
                 .domain(data.map(function (d, i) {
                     return d.af_id;
                 }))
                 .rangeRound([scale_start, scale_end])
                 .padding(scale_padding);*/

        let y = (id) => {
            // 所有的数据
            let index = data.findIndex(T => T.af_id === id)
            // bar_height 每一个单独的高度
            return (bar_height * 1.1) * (index + 1)
        }
        let af_body = d3.select("#af");

        //清除全部
        removeAf()

        // 比例尺子有问题
        /**
         * // 绘制名字
         */
        // 数据实例之后，进行批量渲染
        function drawName() {
            af_body.selectAll(".af-name")
                .data(data).enter()
                .append("text").classed("af-name", true)
                .text(function (d, i) {
                    let name = `${(i + 1)}.${d.name}`;
                    if (name.length > af_name_length) {
                        name = name.slice(0, af_name_length) + "...";
                    }
                    return name;
                })
                .attr("id", function (d) {
                    return "af" + d.af_id;
                }).attr("fill", '#4EA3A6')
                .attr("text-anchor", "start")
                .attr("x", -breadth + 10)
                .attr("y", function (d) {
                    return y(d.af_id) + text_height;
                })
                .on('click', function (D) {
                    // 清除全部
                    removeAu()
                    if (D.af_id !== select_af_id) {
                        // 选中
                        // 绘制有关系的学者, 绘制线条
                        select_af_id = D.af_id
                        //
                        let ary = data_au_af.filter(T => T.af_id === select_af_id)
                        let arr = [...data_au].filter(x => [...ary].some(y => y.au_id === x.au_id));

                        let arr_af=data_af
                        if(select_au_id!==''){
                            let ary = data_au_af.filter(T => T.au_id === select_au_id)
                            arr_af = [...data_af].filter(x => [...ary].some(y => y.af_id === x.af_id));
                        }
                        // 绘制选择的线段
                        draw_au(arr);
                        // 绘制线段
                        draw_au_af_link(data_au_af, arr, arr_af);
                        // 要处理文件
                    } else {
                        // 重置下·
                        // 取消绘制全部线条和文件
                        select_af_id = ''

                        let arr_af=data_af
                        if(select_au_id!==''){
                            let ary = data_au_af.filter(T => T.au_id === select_au_id)
                            arr_af = [...data_af].filter(x => [...ary].some(y => y.af_id === x.af_id));
                        }
                        // 绘制全部
                        draw_au(data_au);
                        // 绘制全部
                        draw_au_af_link(data_au_af, data_au, arr_af);
                    }
                    oneDraw()
                })
                .on("mouseover", function (d) {
                    console.log('选中该//////*****')
                    highlight("af", d.af_id);
                })
                .on("mouseout", function (d) {
                    if ("af" + d.af_id !== selected_id) {
                        recover();
                    }
                    if (selected_id !== "") {
                        highlight(selected_id.slice(0, 2), selected_id.slice(2));
                    }
                })
            // 比例 这是所有机构number_of_papers 这一项数据的最大值
            let max = Math.max(...data.map(T => T.number_of_papers));
            af_body.selectAll(".af-nameX")
                .data(data).enter()
                .append("text").classed("af-nameX", true)
                .text(function (d, i) {
                    return d.number_of_papers
                })
                .attr("fill", '#6bdee2')
                .attr("text-anchor", "start")
                .attr("x", (af_name_width / 6) * 5.2)// 这个值需要
                .attr("y", function (d) {
                    return y(d.af_id) + text_height;
                })
        }

        /**
         * // 绘制柱状图
         */
        function drawHistogram() {
            // append bar for papers of each topic
            const bgWidth = trans_x_bar
            let max_paper = Math.max(...data.map(T => T.number_of_papers));
            let newbar_width = bar_width * 0.81

            //  增加柱状图背景【1】
            function BGHistogram() {
                let bar = af_body.selectAll(".af-paper-barBG")
                    .data(data).enter()
                    .append("g").classed("af-paper-barBG", true)
                    .attr("transform", function (d, i) {
                        //return "translate(" + (bgWidth) + "," + (y(d.af_id)) + ")";
                        return "translate(" + (bgWidth) + "," + (y(d.af_id)) + ")";
                    })
                    .attr("id", function (d) {
                        // 增加背景ID
                        return "afBGarticle" + d.af_id;
                    });
                bar.selectAll("line")
                    .data([{
                        rect_width: bar_width
                    }]).enter()
                    .append("rect")
                    .attr("x", -breadth)
                    .attr("y", 0)
                    .attr("width", function (d, i) {
                        return d.rect_width;
                    })
                    .attr("height", bar_height)
                    .attr("fill", "#eee")//更改选中后颜色


                function top() {
                    let bar = af_body.selectAll(".af-paper-barBG_topLine")
                        .data(data).enter()
                        .append("g").classed("af-paper-barBG_barBG_topLine", true)
                        .attr("transform", function (d, i) {
                            // 进行定位转换
                            return "translate(" + (bgWidth) + "," + (y(d.af_id) - 2) + ")";
                        })
                    bar.selectAll("line")
                        .data([{
                            rect_width: newbar_width
                        }]).enter()
                        .append("line")
                        .attr("x1", -breadth+bar_width)
                        .attr("y2", 0)
                        .attr("x2", -breadth)

                        .attr("y2", 0)
                        .attr("stroke", "#ccc") //去下划线
                        .attr("stroke-width", "2px");
                    let barBG = af_body.selectAll(".af-paper-barBG_topLineBG")
                        .data(data).enter()
                        .append("g").classed("af-paper-barBG_barBG_topLineBG", true)
                        .attr("transform", function (d, i) {
                            return "translate(" + (bgWidth + 100) + "," + (y(d.af_id)) + ")";
                        })
                    //小线段
                    barBG.selectAll("line")
                        .data([{
                            rect_width: newbar_width
                        }]).enter()
                        .append("line")
                        .attr("x1", function (d, i) {
                            return breadth * 0.25 - 5;
                        })
                        .attr("y1", -2)
                        .attr("x2", function (d, i) {
                            return breadth * 0.25;
                        })
                        .attr("y2", -2)
                        .attr("stroke", "transparent")
                        .attr("stroke-width", "2px");
                }

                function bottom() {
                    let bar = af_body.selectAll(".af-paper-barY_linebottom")
                        .data(data).enter()
                        .append("g").classed("af-paper-barY_barY_linebottom", true)
                        .attr("transform", function (d, i) {
                            return "translate(" + (bgWidth) + "," + (y(d.af_id) + bar_height) + ")";
                        })
                    bar.selectAll("line")
                        .data([{
                            rect_width: newbar_width
                        }]).enter()
                        .append("line")
                        .attr("x1", -breadth+bar_width)
                        .attr("y1", bottom_margin)
                        .attr("x2", -breadth)

                        .attr("y2", bottom_margin)
                        .attr("stroke", "#ccc")
                        .attr("stroke-width", "2px");


                    let barBG = af_body.selectAll(".af-paper-barY_linebottomBG")
                        .data(data).enter()
                        .append("g").classed("af-paper-barY_barY_linebottomBG", true)
                        .attr("transform", function (d, i) {
                            return "translate(" + (bgWidth) + "," + (y(d.af_id) + bar_height) + ")";
                        })
                    barBG.selectAll("line")
                        .data([{
                            rect_width: newbar_width
                        }]).enter()
                        .append("line")
                        .attr("x1", function (d, i) {
                            return breadth * 0.25 - 5;
                        })
                        .attr("y1", bottom_margin)
                        .attr("x2", function (d, i) {
                            return breadth * 0.25;
                        })
                        .attr("y2", bottom_margin)
                        .attr("stroke", "#transparent")
                        .attr("stroke-width", "2px");
                }

                // 绘制上下边框
                top()
                bottom()
            }

            BGHistogram()

            // 填充条增加柱状图【1】
            function Histogram() {
                let bar = af_body.selectAll(".af-paper-bar")
                    .data(data).enter()
                    .append("g").classed("af-paper-bar", true)
                    .attr("transform", function (d, i) {
                        return "translate(" + (bgWidth) + "," + (y(d.af_id)) + ")";
                    });
                bar.selectAll("line")
                    .data(function (d) {
                        return [{
                            rect_width: ((d.number_of_papers / max_paper) * newbar_width).toFixed(4)
                        }];
                    }).enter()
                    .append("rect")
                    .attr("x", -breadth)

                    .attr("y", 0)
                    .attr("width", function (d, i) {
                        return d.rect_width;
                    })
                    .attr("height", bar_height)
                    .attr("fill", function (d, i) {
                        return colors[i];
                    })
            }

            Histogram()

            // 头部的背景
            function headerHistogram() {
                let barY = af_body.selectAll(".af-paper-barY")
                    .data(data).enter()
                    .append("g").classed("af-paper-barY", true)
                    .attr("transform", function (d, i) {
                        return "translate(" + (0) + "," + (y(d.af_id)) + ")";
                    }).attr("id", function (d) {
                        // 增加背景ID
                        return "afBG" + d.af_id;
                    });

                barY.selectAll(".af-paper-barY-rect")
                    .data([{}]).enter()
                    .append("rect")
                    .attr("x", -breadth)
                    .attr("y", 0)
                    .attr("width", function (d, i) {// 加宽和整体平移
                        return bgWidth - 5;
                    })
                    .attr("height", bar_height)
                    .attr("fill", '#eee')
                    .attr("opacity", 1)
                //  线条
                //<line x1="0" y1="0" x2="200" y2="200"
                // 绘制上下边框
                top()
                bottom()
            }

            // 左边的背景加上下边框
            headerHistogram()

            function top() {
                let barY = af_body.selectAll(".af-paper-barY_line")
                    .data(data).enter()
                    .append("g").classed("af-paper-barY_line", true)
                    .attr("transform", function (d, i) {
                        return "translate(" + (0) + "," + (y(d.af_id) - 2) + ")";
                    })

                barY.selectAll(".af-paper-barY_line-rect")
                    .data([{}]).enter()
                    .append("line")
                    .attr("x1", -breadth+bgWidth-5)
                    .attr("y1", 0)
                    .attr("x2", -breadth)
                    .attr("y2", 0)
                    .attr("stroke", "#ccc") //左边线段颜色
                    .attr("stroke-width", "2px");
            }

            function bottom() {
                let barY = af_body.selectAll(".af-paper-barY_linebottom")
                    .data(data).enter()
                    .append("g").classed("af-paper-barY_barY_linebottom", true)
                    .attr("transform", function (d, i) {
                        return "translate(" + (0) + "," + (y(d.af_id) + bar_height) + ")";
                    })

                barY.selectAll(".af-paper-barY_linebottom-rect")
                    .data([{}]).enter()
                    .append("line")
                    .attr("x1", -breadth+bgWidth-5)
                    .attr("y1", bottom_margin)
                    .attr("x2", -breadth)
                    .attr("y2", bottom_margin)
                    .attr("stroke", "#ccc") //去掉下划线
                    .attr("stroke-width", "2px");
            }
        }

        drawHistogram()
        //绘制名字
        drawName()

        /**
         * // 绘制绘制链接圆点
         */
        // append af_anchor
        // 绘制链接圆点
        function drawLinkPoint() {
            // append bar for papers of each topic
            af_body.selectAll(".af-anchor-middle")
                .data(data).enter()
                .append("circle").classed("af-anchor-middle", true)
                .attr("id", function (d) {
                    return "af_anchor" + d.af_id;
                })
                .attr("r", anchor_r)
                .attr("cx", af_name_width_start)
                .attr("cy", function (d) {
                    return y(d.af_id) + au_height / 2-3;
                })
                .attr("stroke", "#000")
                .attr("fill", "#fff").attr("opacity", 0);
        }

        drawLinkPoint()

        /**
         * 绘制矩形
         * */
        function drawRectangle() {
            // 最外层
            const drawData = [
                {
                    className: 'af-anchor-middle-RectangleONE',
                    yPosition: -bar_width/12,
                    size: 12,
                    color: '#0fdcc7',
                    opacity: 1,
                    rotate: '45', af_name_width_startRectangle
                },
                {
                    className: 'af-anchor-middle-RectangleTOW',
                    yPosition: -bar_width/14,
                    size: 14,
                    color: '#0f314b',
                    opacity: 1,
                    rotate: '45', af_name_width_startRectangle
                },
                {
                    className: 'af-anchor-middle-RectangleThree',
                    yPosition: -bar_width/20,
                    size: 20,
                    color: '#0fdcc7',
                    opacity: 1,
                    rotate: '45', af_name_width_startRectangle
                },
                // 未激活
                {
                    className: 'af-anchor-middle-RectangleOriginal',
                    yPosition: -bar_width/26,
                    size: 26,
                    color: '#ccc',
                    opacity: 1,
                    rotate: '0', af_name_width_startRectangle: af_name_width_startOriginal
                },
            ]

            function drawONE(drawDatum) {
                const {className, yPosition, size, color, opacity, rotate, af_name_width_startRectangle} = drawDatum
                //console.log(drawDatum,'///*****////')
                let bar = af_body.selectAll(`.${className}`)
                    .data(data).enter()
                    .append("g").classed(className, true)
                    .attr("transform", function (d, i) {
                        //return "translate(" + (af_name_width_start) + "," + (y(d.af_id) + text_height / 2) + ")rotate(45)";
                        //return "translate(" + (af_name_width_startRectangle) + "," + (y(d.af_id) + yPosition / 2) + ")";
                        return "translate(" + (af_name_width_startRectangle) + "," + (y(d.af_id) + au_height / 2-5+ yPosition / 2) + ")rotate(" +rotate+")";
                    }).attr("id", function (d) {
                        // 增加背景ID
                        return className + d.af_id;
                    });
                bar.selectAll("Rectangle")
                    .data([{
                        rect_width: bar_width
                    }]).enter()
                    .append("rect")
                    .attr("x", 0)
                    .attr("y", 0)
                    .attr("height", function (d, i) {
                        return d.rect_width / size;
                    })
                    .attr("width", function (d, i) {
                        return d.rect_width / size;
                    })
                    .attr("fill", color)
                    .attr("opacity", opacity)
            }

            // 循环渲染
            for (let i = 0; i < drawData.length; i++) {
                const drawDatum = drawData[i];
                drawONE(drawDatum)
            }

        }

        drawRectangle()

        /**
         * 绘制背景线
         * */
        function drawBGLine() {
            // 最外层
            const drawData = [
                // 未激活
                {
                    className: 'af-anchor-middle-drawBGLine',
                    yPosition: 20,
                    size: 26,
                    color: '#fff',
                    opacity: 1,
                    rotate: '0', af_name_width_startRectangle: af_name_width_startOriginal
                },
            ]

            function drawONE(drawDatum) {
                const {className, yPosition, size, color, opacity, rotate, af_name_width_startRectangle} = drawDatum
                let bar = af_body.selectAll(`.${className}`)
                    .data(data).enter()
                    .append("g").classed(className, true)
                    .attr("transform", function (d, i) {
                       // return "translate(" + (af_name_width_startRectangle) + "," + (y(d.af_id) + yPosition / 2) + ")rotate(" + rotate + ")";
                    }).attr("id", function (d) {
                        // 增加背景ID
                        return className + d.af_id;
                    });
                bar.selectAll("Rectangle")
                    .data([{
                        rect_width: bar_width
                    }]).enter()
                    .append("rect")
                    .attr("x", function (d, i) {
                        return -size / 2 - 5;
                    })
                    .attr("y", function (d, i) {
                        return (d.rect_width / 30);
                    })
                    .attr("height", function (d, i) {
                        return 1;
                    })
                    .attr("width", function (d, i) {
                        return d.rect_width / size;
                    })
                    .attr("fill", color)
                    .attr("opacity", opacity)
            }

            // 循环渲染
            for (let i = 0; i < drawData.length; i++) {
                const drawDatum = drawData[i];
                drawONE(drawDatum)
            }

        }

        drawBGLine()
    }

    /**
     * 绘制 学者
     * */
    function draw_au(au_list) {
        //
        let trans_x_anchor = margin_af_au_num;
        let trans_x_name = trans_x_anchor + ele_margin;
        // 距离边框的位置
        let trans_x_bar = trans_x_name + au_name_width + ele_margin;

        //let data = au_list.slice(n_au_show * i_au_current, n_au_show * (i_au_current + 1));
        let data = au_list;
        let scale_start = i_au_current * line_stroke_width;
        let scale_end = scale_start + svg_height - margin.top - margin.bottom - i_au_current * line_stroke_width - (i_au_max - i_au_current - 1) * line_stroke_width;
        let line_width = au_width - arrow_label_width;

        /*     let y = d3.scaleBand()
                 .domain(data.map(function (d) {
                     return d.au_id;
                 }))
                 .rangeRound([scale_start, scale_end])
                 .padding(scale_padding);*/
        let y = (id) => {
            // 所有的数据
            let index = data.findIndex(T => T.au_id === id)
            // bar_height 每一个单独的高度
            return (bar_height * 1.1) * (index + 1)
        }

        let au_body = d3.select("#au");
        removeAu()
        // append author names
        // 绘制名字
        function drawName() {
            // 设置名字
            let max = 0
            for (let i = 0, l = data.length; i < l; i++) {
                if (data[i].number_of_papers > max) {
                    max = data[i].number_of_papers;
                }
            }
            au_body.selectAll(".au-nameX")
                // 数据注入
                .data(data).enter()
                .append("text").classed("au-nameX", true)
                .text(function (d, i) {
                    // 论文数量
                    return d.number_of_papers
                })
                .attr("id", function (d) {
                    return "auX" + d.au_id;
                }).attr("fill", '#6bdee2')
                .attr("text-anchor", "start")
                .attr("x", (au_name_width / 4) * 6)// 这个值需要 // 数字的位置
                .attr("y", function (d) {
                    return y(d.au_id) + text_height;
                })
            // 设置占比
            au_body.selectAll(".au-name")
                .data(data).enter()
                .append("text").classed("au-name", true)
                .text(function (d, i) {
                    let name = `${(i + 1)}.${d.name}`;
                    if (name.length > au_name_length) {
                        name = name.slice(0, au_name_length) + "...";
                    }
                    return name;
                })
                .attr("id", function (d) {
                    return "au" + d.au_id;
                }).attr("fill", '#4EA3A6')
                .attr("text-anchor", "start")
                .attr("x", 20)
                .attr("y", function (d) {
                    return y(d.au_id) + text_height;
                })
                .on('click', function (D) {
                    //D 数据
                    // 清除全部
                    removeAf()
                    if (D.au_id !== select_au_id) {
                        // 选中
                        // 绘制有关系的学者, 绘制线条
                        select_au_id = D.au_id
                        //
                        let ary = data_au_af.filter(T => T.au_id === select_au_id)
                        let arr = [...data_af].filter(x => [...ary].some(y => y.af_id === x.af_id));
                        let arr_au=data_au
                        if(select_af_id!==''){
                            let ary = data_au_af.filter(T => T.af_id === select_af_id)
                            arr_au = [...data_au].filter(x => [...ary].some(y => y.au_id === x.au_id));
                        }

                        // 绘制选择的线段
                        draw_af(arr);
                        // 绘制线段
                        draw_au_af_link(data_au_af, arr_au, arr);
                    } else {
                        // 重置下·
                        // 取消绘制全部线条和文件
                        select_au_id = ''

                        let arr_au=data_au
                        if(select_af_id!==''){
                            let ary = data_au_af.filter(T => T.af_id === select_af_id)
                            arr_au = [...data_au].filter(x => [...ary].some(y => y.au_id === x.au_id));
                        }
                        // 绘制全部
                        draw_af(data_af);
                        // 绘制全部
                        draw_au_af_link(data_au_af, arr_au, data_af);
                    }
                    oneDraw()
                })
                .on("mouseover", function (d) {
                    highlight("au", d.au_id);
                })
                .on("mouseout", function (d) {
                    if ("au" + d.au_id !== selected_id) {
                        recover();
                    }
                    if (selected_id !== "") {
                        highlight(selected_id.slice(0, 2), selected_id.slice(2));
                    }
                })
        }


        /**
         * // 绘制柱状图
         */
        function drawHistogram() {
            // append bar for papers of each topic
            const bgWidth = (trans_x_bar / 2) + au_name_width * 0.4
            // 找到之前的最大值paper
            let max_paper = Math.max(...data.map(T => T.number_of_papers));

            //  增加柱状图背景
            function BGHistogram() {
                let bar = au_body.selectAll(".au-paper-barBG")
                    .data(data).enter()
                    .append("g").classed("au-paper-barBG", true)
                    .attr("transform", function (d, i) {
                        return "translate(" + (bgWidth) + "," + (y(d.au_id)) + ")";
                    }).attr("id", function (d) {
                        // 增加背景ID
                        return "auBGarticle" + d.au_id;
                    });
                // 增加组装图
                bar.selectAll(".au-paper-bar-rectBG")
                    .data([{
                        rect_width: bar_width
                    }]).enter()
                    .append("rect")
                    .attr("x", function (d, i) {
                        return d.start;
                    })
                    .attr("y", 0)
                    .attr("width", function (d, i) {
                        return d.rect_width;
                    })
                    .attr("height", bar_height)
                    .attr("fill", '#eee')

                function top() {
                    let bar = au_body.selectAll(".au-paper-barBG_topLine")
                        .data(data).enter()
                        .append("g").classed("au-paper-barBG_topLine", true)
                        .attr("transform", function (d, i) {
                            return "translate(" + (bgWidth) + "," + (y(d.au_id) - 2) + ")";
                        })
                    // 增加组装图
                    bar.selectAll(".au-paper-bar-rectBG")
                        .data([{
                            rect_width: bar_width
                        }]).enter()
                        .append("line")
                        .attr("x1", 0)
                        .attr("y1", 0)
                        .attr("x2", function (d, i) {
                            return d.rect_width;
                        })
                        .attr("y2", 0)
                        .attr("stroke", "#ccc") //215618 去下划线
                        .attr("stroke-width", "2px");


                    let barBG = au_body.selectAll(".au-paper-barBG_topLineBG")
                        .data(data).enter()
                        .append("g").classed("au-paper-barBG_topLineBG", true)
                        .attr("transform", function (d, i) {
                            return "translate(" + (bgWidth) + "," + (y(d.au_id)) + ")";
                        })
                    // 增加组装图
                    barBG.selectAll(".au-paper-bar-rectBG")
                        .data([{
                            rect_width: bar_width
                        }]).enter()
                        .append("line")
                        .attr("x1", function (d, i) {
                            return d.rect_width - 5;
                        })
                        .attr("y1", -2)
                        .attr("x2", function (d, i) {
                            return d.rect_width;
                        })
                        .attr("y2", -2)
                        .attr("stroke", "#transparent")
                        .attr("stroke-width", "2px");
                }

                function bottom() {
                    let bar = au_body.selectAll(".au-paper-barY_linebottom")
                        .data(data).enter()
                        .append("g").classed("au-paper-barY_barY_linebottom", true)
                        .attr("transform", function (d, i) {
                            return "translate(" + (bgWidth) + "," + (y(d.au_id) + bar_height) + ")";
                        })
                    // 增加组装图
                    bar.selectAll(".au-paper-bar-rectBG_barY_barY_linebottom")
                        .data([{
                            rect_width: bar_width
                        }]).enter()
                        .append("line")
                        .attr("x1", 0)
                        .attr("y1", bottom_margin)
                        .attr("x2", function (d, i) {
                            return d.rect_width;
                        })
                        .attr("y2", bottom_margin)
                        .attr("stroke", "#ccc")
                        .attr("stroke-width", "2px");

                    let barBG = au_body.selectAll(".au-paper-barY_linebottomBG")
                        .data(data).enter()
                        .append("g").classed("au-paper-barY_barY_linebottomBG", true)
                        .attr("transform", function (d, i) {
                            return "translate(" + (bgWidth) + "," + (y(d.au_id) + bar_height) + ")";
                        })
                    // 增加组装图
                    barBG.selectAll(".au-paper-bar-rectBG_barY_barY_linebottom")
                        .data([{
                            rect_width: bar_width
                        }]).enter()
                        .append("line")
                        .attr("x1", function (d, i) {
                            return d.rect_width - 5;
                        })
                        .attr("y1", bottom_margin)
                        .attr("x2", function (d, i) {
                            return d.rect_width;
                        })
                        .attr("y2", bottom_margin)
                        .attr("stroke", "transparent")
                        .attr("stroke-width", "2px");
                }

                // 绘制上下边框
                top()
                bottom()
            }

            BGHistogram()

            //  增加柱状图
            function Histogram() {
                let bar = au_body.selectAll(".au-paper-bar")
                    .data(data).enter()
                    .append("g").classed("au-paper-bar", true)
                    .attr("transform", function (d, i) {
                        return "translate(" + (bgWidth) + "," + (y(d.au_id)) + ")";
                    });
                // 增加组装图
                bar.selectAll(".au-paper-bar-rect")
                    .data(function (d) {
                        return [{
                            rect_width: ((d.number_of_papers / max_paper) * bar_width).toFixed(4)
                        }];
                    }).enter()
                    .append("rect")
                    .attr("x", function (d, i) {
                        return d.start;
                    })
                    .attr("y", 0)
                    .attr("width", function (d, i) {
                        return d.rect_width;
                    })
                    .attr("height", bar_height)
                    .attr("fill", function (d, i) {
                        return colors[i];
                    })
                    .attr("stroke-width", line_stroke_width)
            }

            Histogram()

            // 头部的背景

            function headerHistogram() {
                let barX = au_body.selectAll(".au-paper-barX")
                    .data(data).enter()
                    .append("g").classed("au-paper-barX", true)
                    .attr("transform", function (d, i) {
                        //return "translate(" + (0) + "," + (y(d.au_id)) + ")";
                        return "translate(" + (0) + "," + (y(d.au_id)) + ")";
                    }).attr("id", function (d) {
                        // 增加背景ID
                        return "auBG" + d.au_id;
                    });
                //  头部柱状图
                barX.selectAll(".au-paper-barX-rect")
                    .data([{}]).enter()
                    .append("rect")
                    .attr("x", 0)
                    .attr("y", 0)
                    .attr("width", function (d, i) {
                        return bgWidth - 5;
                    })
                    .attr("height", bar_height)
                    .attr("fill", '#eee')
                    .attr("opacity", 1)
            }

            headerHistogram()

            /**
             * 边框
             * */
            function top() {
                let barY = au_body.selectAll(".au-paper-barY_line")
                    .data(data).enter()
                    .append("g").classed("au-paper-barY_line", true)
                    .attr("transform", function (d, i) {
                        return "translate(" + (0) + "," + (y(d.au_id) - 2) + ")";
                    })

                barY.selectAll(".au-paper-barY_line-rect")
                    .data([{}]).enter()
                    .append("line")
                    .attr("x1", 0)
                    .attr("y2", 0)
                    .attr("x2", bgWidth - 5)
                    .attr("y2", 0)
                    .attr("stroke", "#ccc") //去下划线
                    .attr("stroke-width", "2px");
            }

            function bottom() {
                let barY = au_body.selectAll(".au-paper-barY_linebottom")
                    .data(data).enter()
                    .append("g").classed("au-paper-barY_barY_linebottom", true)
                    .attr("transform", function (d, i) {
                        return "translate(" + (0) + "," + (y(d.au_id) + bar_height) + ")";
                    })

                barY.selectAll(".au-paper-barY_linebottom-rect")
                    .data([{}]).enter()
                    .append("line")
                    .attr("x1", 0)
                    .attr("y1", bottom_margin)
                    .attr("x2", bgWidth - 5)
                    .attr("y2", bottom_margin)
                    .attr("stroke", "#ccc") //#215168
                    .attr("stroke-width", "2px");
            }

            top()
            bottom()
        }

        drawHistogram()
        drawName()

        /**
         * 绘制圆点
         * */
        function drawLinkPoint() {
            // 标志点小圆点
            au_body.selectAll(".au-anchor-middle")
                .data(data).enter()
                .append("circle").classed("au-anchor-middle", true)
                .attr("id", function (d) {
                    return "au_anchor" + d.au_id;
                })
                .attr("r", anchor_r)
                .attr("cx", -af_name_width_startRectangle / 15-10)
                .attr("cy", function (d) {
                    return y(d.au_id) + bar_height / 2-3;
                })
                .attr("stroke", "#000")
                .attr("fill", "#fff").attr("opacity", 0);
        }

        drawLinkPoint()

        // append au_anchor

        /**
         * 绘制蓝色矩形矩形
         * */
        function drawRectangle() {
            // 最外层
            const bgWidth = -af_name_width_startRectangle / 15

            const drawData = [
                {
                    className: 'au-anchor-middle-RectangleONE',
                    yPosition: 10,
                    size: 12,
                    color: '#0fdcc7',
                    opacity: 1,
                    rotate: '45', bgWidth
                },
                {
                    className: 'au-anchor-middle-RectangleTOW',
                    yPosition: 13,
                    size: 14,
                    color: '#0f314b',
                    opacity: 1,
                    rotate: '45', bgWidth
                },
                {
                    className: 'au-anchor-middle-RectangleThree',
                    yPosition: 20,
                    size: 20,
                    color: '#0fdcc7',
                    opacity: 1,
                    rotate: '45', bgWidth
                },
                // 未激活
                {
                    className: 'au-anchor-middle-RectangleOriginal',
                    yPosition: 25,
                    size: 26,
                    color: '#ccc',
                    opacity: 1,
                    rotate: '0',
                    bgWidth: -af_name_width_startRectangle / 13
                },
            ]
            /***
             * 控制右侧logo位置
             */
            function drawONE(drawDatum) {
                const {className, yPosition, size, color, opacity, rotate, bgWidth} = drawDatum
                let bar = au_body.selectAll(`.${className}`)
                    .data(data).enter()
                    .append("g").classed(className, true)
                    .attr("transform", function (d, i) {
                        return "translate(" + (bgWidth-10) + "," + (y(d.au_id) + yPosition / 2) + ")rotate(" + rotate + ")";
                    }).attr("id", function (d) {
                        // 增加背景ID
                        return className + d.au_id;
                    });
                bar.selectAll("Rectangle")
                    .data([{
                        rect_width: bar_width
                    }]).enter()
                    .append("rect")
                    .attr("x", 0)
                    .attr("y", 0)
                    .attr("height", function (d, i) {
                        return d.rect_width / size;
                    })
                    .attr("width", function (d, i) {
                        return d.rect_width / size;
                    })
                    .attr("fill", color)
                    .attr("opacity", opacity)
            }

            // 循环渲染
            for (let i = 0; i < drawData.length; i++) {
                const drawDatum = drawData[i];
                drawONE(drawDatum)
            }

        }

        drawRectangle()

        /**
         * 绘制蓝色矩形后面的小线段
         * */
        function drawBGLine() {
            // 最外层
            const drawData = [
                // 未激活
                {
                    className: 'au-anchor-middle-BGLine',
                    yPosition: 20,
                    size: 26,
                    color: '#ccc',
                    opacity: 1,
                    rotate: '0', bgWidth: -af_name_width_startRectangle / 17
                },
            ]

            function drawONE(drawDatum) {
                const {className, yPosition, size, color, opacity, rotate, bgWidth} = drawDatum
                /* console.log('原始胡数据');
                 console.log(data);*/
                let bar = au_body.selectAll(`.${className}`)
                    .data(data).enter()
                    .append("g").classed(className, true)
                    .attr("transform", function (d, i) {
                        return "translate(" + (bgWidth - 10) + "," + (y(d.au_id) + yPosition / 2) + ")rotate(" + rotate + ")";
                    }).attr("id", function (d) {
                        // 增加背景ID
                        return className + d.au_id;
                    });
                bar.selectAll("Rectangle")
                    .data([{
                        rect_width: bar_width
                    }]).enter()
                    .append("rect")
                    .attr("x", function (d, i) {
                        return size / 2;
                    })
                    .attr("y", function (d, i) {
                        return (d.rect_width / 30);
                    })
                    .attr("height", function (d, i) {
                        return 1;
                    })
                    .attr("width", function (d, i) {
                        return d.rect_width / size;
                    })
                    .attr("fill", color)
                    .attr("opacity", opacity)
            }

            // 循环渲染
            for (let i = 0; i < drawData.length; i++) {
                const drawDatum = drawData[i];
                drawONE(drawDatum)
            }

        }

        drawBGLine()
    }

    /**
     * 绘制线条
     * */
    function draw_au_af_link(data_au_af, data_au, data_af) {
        function is_showed(showed, type, id) {
            let flag = false;
            for (let i = 0; i < showed.length; i++) {
                if (showed[i][type + "_id"] == id) {
                    flag = true;
                    break;
                }
            }
            return flag;
        }

        function get_anchor_index(anchor_list, anchor_id) {
            for (let i = 0; i < anchor_list.length; i++) {
                if (anchor_list[i] == anchor_id) {
                    return i;
                }
            }
            return -1;
        }

        let af_showed = data_af.slice(n_af_show * i_af_current, n_af_show * (i_af_current + 1));
        let au_showed = data_au.slice(n_au_show * i_au_current, n_au_show * (i_au_current + 1));


        let anchor_af = []; // 单位 anchor 的 id 列表
        let anchor_au = []; // 作者 anchor 的 id 列表
        let af_au_matrix = [];  //  单位和作者的关系矩阵

        for (let i = 0; i < i_af_current; i++) {
            anchor_af.push("af_index" + i);
        }
        for (let i = 0; i < af_showed.length; i++) {
            anchor_af.push("af_anchor" + af_showed[i].af_id);
        }
        for (let i = i_af_current + 1; i <= i_af_max; i++) {
            anchor_af.push("af_index" + i);
        }

        for (let i = 0; i < i_au_current; i++) {
            anchor_au.push("au_index" + i);
        }
        for (let i = 0; i < au_showed.length; i++) {
            anchor_au.push("au_anchor" + au_showed[i].au_id);
        }
        for (let i = i_au_current + 1; i <= i_au_max; i++) {
            anchor_au.push("au_index" + i);
        }

        for (let i = 0; i < anchor_af.length; i++) {  // 初始化
            af_au_matrix.push([]);
            for (let j = 0; j < anchor_au.length; j++) {
                af_au_matrix[i].push(0);
            }
        }
        for (let p = 0; p < data_au_af.length; p++) { // 计算矩阵
            let flag_af = is_showed(af_showed, "af", data_au_af[p].af_id);
            let flag_au = is_showed(au_showed, "au", data_au_af[p].au_id);
            if (flag_af && flag_au) {
                let anchor_index_af = get_anchor_index(anchor_af, "af_anchor" + data_au_af[p].af_id);
                let anchor_index_au = get_anchor_index(anchor_au, "au_anchor" + data_au_af[p].au_id);
                af_au_matrix[anchor_index_af][anchor_index_au] = data_au_af[p]['papers'];
            } else if (flag_af) {
                let index_au = get_au_index(data_au, data_au_af[p].au_id);
                if (index_au != -1) {
                    let anchor_index_af = get_anchor_index(anchor_af, "af_anchor" + data_au_af[p].af_id);
                    let anchor_index_au = get_anchor_index(anchor_au, "au_index" + parseInt(index_au / n_au_show));
                    af_au_matrix[anchor_index_af][anchor_index_au] += data_au_af[p]['papers'];
                }
            } else if (flag_au) {
                let index_af = get_af_index(data_af, data_au_af[p].af_id);
                if (index_af != -1) {
                    let anchor_index_af = get_anchor_index(anchor_af, "af_index" + parseInt(index_af / n_af_show));
                    let anchor_index_au = get_anchor_index(anchor_au, "au_anchor" + data_au_af[p].au_id);
                    af_au_matrix[anchor_index_af][anchor_index_au] += data_au_af[p]['papers'];
                }
            } else {
                let index_au = get_au_index(data_au, data_au_af[p].au_id);
                let index_af = get_af_index(data_af, data_au_af[p].af_id);
                if (index_af != -1 && index_au != -1) {
                    let anchor_index_af = get_anchor_index(anchor_af, "af_index" + parseInt(index_af / n_af_show));
                    let anchor_index_au = get_anchor_index(anchor_au, "au_index" + parseInt(index_au / n_au_show));
                    af_au_matrix[anchor_index_af][anchor_index_au] += data_au_af[p]['papers'];
                } else {
                    // console.log("index_af==-1 or index_au==-1");
                }
            }
        }

        let au_af_data = []; // au. af, weight
        let row = af_au_matrix.length;
        if (row != 0) {
            let column = af_au_matrix[0].length;
            for (let i = 0; i < row; i++) {  // 初始化
                for (let j = 0; j < column; j++) {
                    if (af_au_matrix[i][j] > 0) {
                        au_af_data.push([anchor_af[i], anchor_au[j], af_au_matrix[i][j]]);
                    }
                }
            }
        }

        // remove all au_af link
        d3.selectAll(".au-af").remove();
        /**
         * 绘制线段
         * */
            // draw
        let au_af_link = d3.select("#link")
                .selectAll(".au-af")
                .data(au_af_data)
                .enter().append("path")
                .classed("au-af", true)
                .attr("af", function (d) {
                    return d[0];
                })
                .attr("au", function (d) {
                    return d[1];
                })
                .attr("stroke", normal_color)
                .attr("d", function (d) {
                    let af = d3.select("#" + d[0]);
                    let au = d3.select("#" + d[1]);

                    if (!af.node() || !au.node()) {
                        console.log(d)
                    }

                    let source_x = parseInt(af.attr("cx")) + trans_x_af;
                    let source_y = parseInt(af.attr("cy")) + trans_y_af;

                    let target_x = parseInt(au.attr("cx")) + trans_x_au;
                    let target_y = parseInt(au.attr("cy")) + trans_y_au;

                    /*      let path_str = "M " + source_x + " " + source_y;
                          path_str += " L " + target_x + " " + target_y;*/
                    //return path_str;  M150 0 L75 200 L225 200 Z
                    return `M ${source_x} ${source_y}  L  ${target_x} ${target_y + 5} L ${target_x} ${target_y} Z`;
                })
                /*   .attr("stroke-width", function (d) {
                       return Math.sqrt(d[2]);
                   }) */
                .attr("stroke-width", function (d) {
                    return 1;
                })
                .attr("fill", "none")
                .attr("opacity", light_opacity);

        au_af_link.filter(function (d) {
            return (d[0].indexOf("af_anchor") != -1) && (d[1].indexOf("au_anchor") != -1);
        }).attr("opacity", normal_opacity);
    }

    /**
     * 高亮状态
     * */
    function highlight(node_type, node_id) {
        let cl = highlight_color;// 填充的颜色
        // highlight au name or af name
        //  学者高亮
        function highlightName() {
            d3.selectAll(".af-name")
                .attr("stroke", normal_color)
                .attr("stroke-width", normal_stroke_width);

            d3.selectAll(".au-name")
                .attr("stroke", normal_color)
                .attr("stroke-width", normal_stroke_width);
            // 判断自生背景,这是学者的
            if (node_type === 'au') {
                let id = 'auBG' + node_id;
                let articleId = 'auBGarticle' + node_id;
                // 划过的字体背景
                d3.select("#" + id)
                    //stroke Stroke属性定义一条线，文本或元素轮廓颜色：
                    .attr("opacity", 1)
                // 柱状图背景
                d3.select("#" + articleId)
                    //stroke Stroke属性定义一条线，文本或元素轮廓颜色：
                    .attr("opacity", 1)
                const drawData = [
                    {className: 'au-anchor-middle-RectangleONE'},
                    {className: 'au-anchor-middle-RectangleTOW'},
                    {className: 'au-anchor-middle-RectangleThree'},
                ]
                for (let i = 0; i < drawData.length; i++) {
                    const {className} = drawData[i];
                    let id = "#" + className + node_id
                    d3.select(id).attr("opacity", 1)
                }
                let RectangleOriginal = "#" + "au-anchor-middle-RectangleOriginal" + node_id
                d3.select(RectangleOriginal).attr("opacity", 0)
            } else {//这是机构的
                // 1，机构先是增加背景
                //  2，增加id 给每一个背景
                //  3，在学者滑动的时候改变机构的背景
                //  4，改变自身的背景
                let id = 'afBG' + node_id;
                let articleId = 'afBGarticle' + node_id;
                // 划过的字体颜色
                d3.select("#" + id)
                    //stroke Stroke属性定义一条线，文本或元素轮廓颜色：
                    .attr("opacity", 1)
                // 柱状图背景
                d3.select("#" + articleId)
                    //stroke Stroke属性定义一条线，文本或元素轮廓颜色：
                    .attr("opacity", 1)
                const drawData = [
                    {className: 'af-anchor-middle-RectangleONE'},
                    {className: 'af-anchor-middle-RectangleTOW'},
                    {className: 'af-anchor-middle-RectangleThree'},
                ]
                for (let i = 0; i < drawData.length; i++) {
                    const {className} = drawData[i];
                    let id = "#" + className + node_id
                    d3.select(id).attr("opacity", 1)
                }
                let RectangleOriginal = "#" + "af-anchor-middle-RectangleOriginal" + node_id
                d3.select(RectangleOriginal).attr("opacity", 0)
            }
        }

        highlightName()

        // 高亮机构
        if (node_type === "au") {
            let linked_af = [];
            // highlight au_af link
            /*      d3.selectAll(".au-af")
                      .attr("opacity", light_opacity);*/
            let au_af_link = d3.selectAll(".au-af").filter(function (d) {
                let flag = d[1] === ("au_anchor" + node_id.toString());
                if (flag) {
                    linked_af.push(d[0]);
                }
                return flag;
            });

            au_af_link.attr("stroke", cl)
                .attr("opacity", highlight_opacity)
                .attr("fill", "#0fffe2");

            // highlight af name  绘制机构名称
            function f1() {
                let af_nodes = d3.selectAll(".af-name").filter(function (d) {
                    let af_id = "af_anchor" + d.af_id;
                    return linked_af.indexOf(af_id) !== -1;
                });

                af_nodes.attr("stroke", cl)
                    .attr("stroke-width", highlight_stroke_width);
            }

            // 单位背景展示
            let barX = d3.selectAll(".af-paper-barY").filter(function (d) {
                let af_id = "af_anchor" + d.af_id;
                return linked_af.indexOf(af_id) !== -1;
            });
            barX.attr("opacity", 1);
            // 单位背景柱状图
            let barBG = d3.selectAll(".af-paper-barBG").filter(function (d) {
                let af_id = "af_anchor" + d.af_id;
                return linked_af.indexOf(af_id) !== -1;
            });
            barBG.attr("opacity", 1);

            /*
            * 绘制高亮
            * */
            function side() {
                // 单位背景柱状图
                const drawData = [
                    {className: '.af-anchor-middle-RectangleONE'},
                    {className: '.af-anchor-middle-RectangleTOW'},
                    {className: '.af-anchor-middle-RectangleThree'},
                    {className: '.af-anchor-middle-RectangleOriginal'},
                ]
                for (let i = 0; i < drawData.length; i++) {
                    const {className} = drawData[i];
                    let barBG = d3.selectAll(className).filter(function (d) {
                        let af_id = "af_anchor" + d.af_id;
                        return linked_af.indexOf(af_id) !== -1;
                    });
                    if (className.indexOf("RectangleOriginal") !== -1) {
                        barBG.attr("opacity", 0);
                    } else {
                        barBG.attr("opacity", 1);
                    }
                }
            }

            side()
        } else if (node_type === "af") {
            // 高亮学者
            let linked_au = [];
            // highlight au_af link
            d3.selectAll(".au-af")
                .attr("opacity", light_opacity);

            let link = d3.selectAll(".au-af").filter(function (d) {
                let flag = d[0] === ("af_anchor" + node_id.toString());
                if (flag) {
                    linked_au.push(d[1]);
                }
                return flag;
            });
            // 学者柱状图
            link.attr("stroke", cl)
                .attr("opacity", highlight_opacity).attr("fill", "#0fffe2");
            // 设置背景块 控制的是g 分组的状态
            let barX = d3.selectAll(".au-paper-barX").filter(function (d) {
                let au_id = "au_anchor" + d.au_id;
                return linked_au.indexOf(au_id) !== -1;
            });
            barX.attr("opacity", 1);
            // 学者柱状图背景
            link.attr("stroke", cl)
                .attr("opacity", highlight_opacity)
            // 设置背景块 控制的是g 分组的状态
            let barXBG = d3.selectAll(".au-paper-barBG").filter(function (d) {
                let au_id = "au_anchor" + d.au_id;
                return linked_au.indexOf(au_id) !== -1;
            });
            barXBG.attr("opacity", 1);

            // 选中文字
            function f() {
                let au_nodes = d3.selectAll(".au-name").filter(function (d) {
                    let au_id = "au_anchor" + d.au_id;
                    return linked_au.indexOf(au_id) !== -1;
                });
                au_nodes.attr("stroke", cl)
                    .attr("stroke-width", highlight_stroke_width);
            }

            function au_side() {
                // 单位背景柱状图
                const drawData = [
                    {className: '.au-anchor-middle-RectangleONE'},
                    {className: '.au-anchor-middle-RectangleTOW'},
                    {className: '.au-anchor-middle-RectangleThree'},
                    {className: '.au-anchor-middle-RectangleOriginal'},
                ]
                for (let i = 0; i < drawData.length; i++) {
                    const {className} = drawData[i];
                    let barBG = d3.selectAll(className).filter(function (d) {
                        let au_id = "au_anchor" + d.au_id;
                        return linked_au.indexOf(au_id) !== -1;
                    });
                    if (className.indexOf("RectangleOriginal") !== -1) {
                        barBG.attr("opacity", 0);
                    } else {
                        barBG.attr("opacity", 1);
                    }
                }
            }

            au_side()
        }
        //d3.event.sourceEvent.stopPropagation();
    }

    /**
     * 退出恢复原始状态
     * */
    const selectAllAry = [
        {name: ".au-paper-barX"},
        {name: ".au-paper-barBG"},
        {name: ".af-paper-barY"},
        {name: ".af-paper-barBG"},
        {name: ".af-anchor-middle-RectangleONE"},
        {name: ".af-anchor-middle-RectangleTOW"},
        {name: ".af-anchor-middle-RectangleThree"},
        {name: ".au-anchor-middle-RectangleONE"},
        {name: ".au-anchor-middle-RectangleTOW"},
        {name: ".au-anchor-middle-RectangleThree"},
    ]

    function recover() {
        // recover au name
        d3.selectAll(".au-name")
            .attr("stroke", normal_color)
            .attr("stroke-width", normal_stroke_width);

        // recover af name
        d3.selectAll(".af-name")
            .attr("stroke", normal_color)
            .attr("stroke-width", normal_stroke_width);

        // recover au_af link
        let link = d3.selectAll(".au-af")
            .attr("stroke", normal_color)
            .attr("opacity", light_opacity);

        link.filter(function (d) {
            return (d[0].indexOf("af_anchor") !== -1) && (d[1].indexOf("au_anchor") !== -1);
        }).attr("opacity", normal_opacity);
        // 背景取消

        for (let i = 0; i < selectAllAry.length; i++) {
            const {name} = selectAllAry[i];
            d3.selectAll(name).attr("opacity", 0);
        }
        //
        d3.selectAll(".au-af")
            .attr("fill", "none");
        //// 背景显示
        const ShowAry = [
            {name: ".af-anchor-middle-RectangleOriginal"},
            {name: ".au-anchor-middle-RectangleOriginal"},
        ]
        for (let i = 0; i < ShowAry.length; i++) {
            const {name} = ShowAry[i];
            d3.selectAll(name).attr("opacity", 1);
        }
    }

    /**
     * 第一次渲染
     * */
    function oneDraw() {
        for (let i = 0; i < selectAllAry.length; i++) {
            const {name} = selectAllAry[i];
            d3.selectAll(name).attr("opacity", 0);
        }
    }

    oneDraw()


    function removeAf() {
        let af_body = d3.select("#af");
        // remove all text
        af_body.selectAll(".arrow-up").remove();
        af_body.selectAll(".arrow-down").remove();
        af_body.selectAll(".af-name").remove();
        af_body.selectAll(".af-paper-bar").remove();
        af_body.selectAll(".af-anchor-up").remove();
        af_body.selectAll(".af-anchor-middle").remove();
        af_body.selectAll(".af-anchor-down").remove();
        af_body.selectAll(".af-paper-barBG").remove();
        af_body.selectAll(".af-paper-barBG_topLine").remove();
        af_body.selectAll(".af-paper-barBG_barBG_topLine").remove();
    
    
        af_body.selectAll(".af-name").remove();
        af_body.selectAll(".af-nameX").remove();
        af_body.selectAll(".af-paper-barBG").remove();
        af_body.selectAll(".af-paper-barBG_topLine").remove();
        af_body.selectAll(".af-paper-barBG_barBG_topLine").remove();
        af_body.selectAll(".af-paper-barBG_topLineBG").remove();
        af_body.selectAll(".af-paper-barBG_barBG_topLineBG").remove();
        af_body.selectAll(".af-paper-barY_linebottom").remove();
        af_body.selectAll(".af-paper-barY_barY_linebottom").remove();
        af_body.selectAll(".af-paper-barY_linebottomBG").remove();
        af_body.selectAll(".af-paper-barY_barY_linebottomBG").remove();
        af_body.selectAll(".af-paper-bar").remove();
        af_body.selectAll(".af-paper-barY").remove();
        af_body.selectAll(".af-paper-barY-rect").remove();
        af_body.selectAll(".af-paper-barY_line").remove();
        af_body.selectAll(".af-paper-barY_line-rect").remove();
        af_body.selectAll(".af-paper-barY_linebottom").remove();
        af_body.selectAll(".af-paper-barY_barY_linebottom").remove();
        af_body.selectAll(".af-paper-barY_linebottom-rect").remove();
        af_body.selectAll(".af-anchor-middle").remove();
        af_body.selectAll(".af-anchor-middle-RectangleONE").remove();
        af_body.selectAll(".af-anchor-middle-RectangleTOW").remove();
        af_body.selectAll(".af-anchor-middle-RectangleThree").remove();
        af_body.selectAll(".af-anchor-middle-RectangleOriginal").remove();
        af_body.selectAll(".af-anchor-middle-drawBGLine").remove();
        af_body.selectAll(".au-af").remove();
    
    
        d3.selectAll(".af-af").remove();
    }
    
    /**
     * 清除au绘制
     * */
    function removeAu() {
        let au_body = d3.select("#au");
        // remove all elements
        au_body.selectAll(".arrow-up").remove();
        au_body.selectAll(".arrow-down").remove();
        au_body.selectAll(".au-nameX").remove();
        au_body.selectAll(".au-name").remove();
        au_body.selectAll(".au-anchor-up").remove();
        au_body.selectAll(".au-anchor-middle").remove();
        au_body.selectAll(".au-anchor-down").remove();
    
        // 处理其他
        au_body.selectAll(".au-paper-bar").remove();
        au_body.selectAll(".au-paper-barBG").remove();
        au_body.selectAll(".au-paper-bar-rectBG").remove();
        au_body.selectAll(".au-paper-barBG_topLine").remove();
        au_body.selectAll(".au-paper-bar-rectBG").remove();
        au_body.selectAll(".au-paper-barBG_topLineBG").remove();
        au_body.selectAll(".au-paper-bar-rectBG").remove();
        au_body.selectAll(".au-paper-barY_linebottom").remove();
        au_body.selectAll(".au-paper-bar-rectBG_barY_barY_linebottom").remove();
        au_body.selectAll(".au-paper-barY_linebottomBG").remove();
        au_body.selectAll(".au-paper-barY_barY_linebottomBG").remove();
        au_body.selectAll(".au-paper-bar-rectBG_barY_barY_linebottom").remove();
        au_body.selectAll(".au-paper-bar").remove();
        au_body.selectAll(".au-paper-bar-rect").remove();
        au_body.selectAll(".au-paper-barX").remove();
        au_body.selectAll(".au-paper-barX-rect").remove();
        au_body.selectAll(".au-paper-barY_line").remove();
        au_body.selectAll(".au-paper-barY_line-rect").remove();
        au_body.selectAll(".au-paper-barY_linebottom").remove();
        au_body.selectAll(".au-paper-barY_barY_linebottom").remove();
        au_body.selectAll(".au-paper-barY_linebottom-rect").remove();
        au_body.selectAll(".au-anchor-middle").remove();
        au_body.selectAll(".au-anchor-middle-RectangleONE").remove();
        au_body.selectAll(".au-anchor-middle-RectangleTOW").remove();
        au_body.selectAll(".au-anchor-middle-RectangleThree").remove();
        au_body.selectAll(".au-anchor-middle-RectangleOriginal").remove();
        au_body.selectAll(".au-anchor-middle-BGLine").remove();
        au_body.selectAll(".au-af").remove();
    
    
        d3.selectAll(".au-af").remove();
    }
}


/**
 * 清除af绘制
 * */
