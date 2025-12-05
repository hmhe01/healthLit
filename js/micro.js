let url = "http://bdbe.cn/bioservice/pubmed/hight_cited?year=10"

/**
* 清除af绘制
* */

$.ajax({
    type: "GET",
    url: url, //"./data/high_cited3.json",
    dataType: "json",
    contentType: "application/json",
    context: document.body,
    async: false,

    success: function (data) {
        if (data.code === 200) {
            papers = data.data;
            papers=papers.sort((a,b)=>b.cited_count-a.cited_count)
            papers=papers.slice(0,100);
            console.log(papers)
            recommend_paper(papers, "recommendPaper");

        } else {
            alert(data.code)
        }
    }
})
