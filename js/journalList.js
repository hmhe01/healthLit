function journalList(data, id) {
    data = data.sort((a, b) => b.paperList.length - a.paperList.length).slice(0, 20)
    let journalDOM = document.getElementById(id);
    let innerStr = `<div class="journal-list">`
    for (let i = 0; i < data.length; i++) {
        innerStr += `
        <div class="journal-item">
            <span class="journal-name">${data[i].journal}</span>
            <span class="journal-papers">(${data[i].paperList.length})</span>
        </div>
        `
    }
    innerStr += "</div>"
    innerStr += `<div class="paper-list"></div>`
    journalDOM.innerHTML = innerStr;

    let currentselected = 0;
    let currentpaperList = data[0].paperList;

    let $journalitem = $(".journal-item")
    ///初始选中
    $($journalitem[0]).addClass('selected')
    paperlist();

    ///点击事件
    $journalitem.click((event) => {
        let index = $(event.currentTarget).index()
        $($journalitem[currentselected]).removeClass('selected')
        currentselected=index
        currentpaperList = data[currentselected].paperList
        $($journalitem[currentselected]).addClass('selected')
        paperlist();
    })

    function paperlist(){
        let paperStr = ""
        currentpaperList=currentpaperList.sort((a,b)=>Number(b.cited_count)-Number(a.cited_count))
        for (let i = 0; i < currentpaperList.length; ++i) {
            let name=currentpaperList[i].name.join()
            paperStr += `
            <div class="paper-item">
                <span class="paper-title">${currentpaperList[i].title}</span><br>
                <span class="paper-detail">${currentpaperList[i].name.join()}</span><br>
                <span class="paper-detail">Publication year:</span>
                <span class="paper-name">${currentpaperList[i].pyear}</span>
                <span class="paper-detail" style="left:10%">Total citations:</span>
                <span class="paper-name" style="left:10%">${currentpaperList[i].cited_count}</span>
                <div class="paper-chart" style="width: 150px;height:50px;" id="chart_${currentpaperList[i].pmid}"></div>
            </div>
            `
        }
        $(".paper-list").html(paperStr)
    
        console.log(currentpaperList)
        let max=d3.max(currentpaperList.map(d=>d3.max(d.years.map(y=>y.count))))
        for (let i = 0; i < currentpaperList.length; ++i) {
            let myChart = echarts.init(document.getElementById(`chart_${currentpaperList[i].pmid}`));
            let option = {
                tooltip:{
                    trigger: 'axis',
                    axisPointer : {            // 坐标轴指示器，坐标轴触发有效
                        type : 'shadow'        // 默认为直线，可选为：'line' | 'shadow'
                    }
                },
                grid:{
                    top:"20%",
                    bottom:"5%"
                },
                xAxis: {
                    type: 'category',
                    //boundaryGap: false,
                    show:true,
                    data: currentpaperList[i].years.sort((a,b)=>a.year-b.year).map(d=>d.year)
                },
                yAxis: {
                    type: 'value',
                    show:false,
                    //max:max
                },
                series: [
                    {
                        type: 'bar',
                        smooth: true,
                        color: "#6ed0dd",
                        label: {
                            show: false,
                        },
                        data: currentpaperList[i].years.sort((a,b)=>a.year-b.year).map(d=>d.count),
                    }
                ]
            };
            myChart.setOption(option, true);
        }
    }
}
