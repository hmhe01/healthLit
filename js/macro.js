let selectedKeywords = [];
let selected_nameAry = [];
let total_words = [];
let option_data = [];

// Initialise macro-level charts
function initGraph(meshWords = []) {
    let urlCountry = "http://bdbe.cn/bioservice/pubmed/country?year=5";
    let urlRank = "http://bdbe.cn/bioservice/pubmed/paper_trend?year=5";
    let urlHighCited = "http://bdbe.cn/bioservice/pubmed/hight_cited?year=5";

    if (meshWords.length) {
        urlCountry += `&meshs=[` + meshWords + `]`
        urlRank += `&meshs=[` + meshWords + `]`
        urlHighCited += `&meshs=[` + meshWords + `]`
    }

    // Country map + ranking
    $.ajax({
        async: false,
        type: 'get',
        dataType: 'json',
        url: urlCountry, // "./data/country" + yearShow + ".json",
        success: function (data) {
            if (data.code === 200) {
                let country_distribution = data.data
                console.info(country_distribution);
                let country_rank = data.data.slice(0, 20);
                countryDistributionMap(country_distribution, "countryDistribution");// 绘制地图
                countryRankStripe(country_rank.sort((a, b) => a.value - b.value), "countryRank");// 绘制柱状图


            } else {
                alert(data.code)
            }
        }
    })

    // Yearly paper count
    $.ajax({
        async: false,
        type: 'get',
        dataType: 'json',
        url: urlRank, //"./data/paper_trend" + yearShow + ".json",
        success: function (data) {
            if (data.code === 200) {
                let paper_published = data.data;
                paperTrendBar(paper_published, "paperTrend");

            } else {
                alert(data.code)
            }
        }
    })


    /////////////////////////////////////////   Journal visualisation (under development)   //////////////////////////////////

    $.ajax({
        async: false,
        type: 'get',
        dataType: 'json',
        url: urlHighCited, //"./data/high_cited10.json",
        success: function (results) {
            if (results.code === 200) {

                let data = results.data;
                console.info(data);
                let articleArray = data.map(d => d.journal)
                console.info(articleArray);
                let range_article = [...new Set(articleArray)].map(d => {
                    let articles = data.filter(m => m.journal == d)
                    return {
                        journal: d,
                        paperList: articles
                    }
                })

                range_article.sort((a, b) => b.paperList.length - a.paperList.length)
                journalList(range_article, "journal")

            } else {
                alert(results.code)
            }
        }
    })

}

let urlSub = "http://bdbe.cn/bioservice/pubmed/subject?year=5";
// Load subject terms
$.ajax({
    type: "GET",
    url: urlSub, //"./data/subject_highcited.json",
    dataType: "json",
    contentType: "application/json",
    context: document.body,
    async: false,
    success: function (D) {
        if (D.code === 200) {
            //console.info(D.data);
            total_words = D.data;
        } else {
            alert(D.code)
        }
    }
});


initGraph()

/**
 * Prepare dropdown data and handle selection
 * */
selected_idAry = []
for (let i = 0; i < total_words.length; i++) {
    // Render keyword list item
    const { id, name, value } = total_words[i]
    let new_keyword_dom = document.createElement("li");
    new_keyword_dom.innerText = `${name}(${value})`; //
    document.getElementById("SelectedKeyWords").appendChild(new_keyword_dom);
    // 处理下拉框的data
    const o = {
        label: `${name}(${value})`,
        title: `${name}`,// store id in title attribute
        value: `${name}${value}`,
        selected: true
    };
    option_data.push(o);

}

$(document).ready(function () {
    // Init multiselect
    const $SearchInput = $('#YearInput')
    $SearchInput.multiselect({
        includeSelectAllOption: true,
        enableCaseInsensitiveFiltering: true,
        enableFiltering: true,
        buttonWidth: '80%',
        buttonHeight: '80%',
        maxHeight: 500,
        numberDisplayed: 0.5,
            // When dropdown is closed, refresh selection
        onDropdownHidden: function () {
            let selected_keywords = [];
            selected_idAry = [];
            httppass_keywords = [];
            selectedKeywords = [];
            selected_nameAry = [];
            $('#YearBox option:selected').each(function () {
                let temp = $(this).attr('title');
                selected_keywords.push($(this).text());
                // & must be escaped as %26
                selected_nameAry.push(`"${temp.replace(/\&/g, "%26")}"`);
                //console.log(selected_nameAry);
            });
            document.getElementById("SelectedKeyWords").innerHTML = "";
            for (let i = 0; i < selected_keywords.length; i++) {
                let new_keyword_dom = document.createElement("li");
                new_keyword_dom.innerText = selected_keywords[i];
                document.getElementById("SelectedKeyWords").appendChild(new_keyword_dom);
            }
            initGraph(selected_nameAry);

        }
    });
    // Provide options to the multiselect
    $SearchInput.multiselect('dataprovider', option_data);
});


//////////////////////////////////////////   Keywords + word cloud (legacy, commented out)   ////////////////////////////////////////




