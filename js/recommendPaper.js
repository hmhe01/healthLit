let date=new Date();
let current_year=date.getFullYear();
// console.log(current_year)
function recommend_paper(papers,id){
    document.getElementById(id).innerHTML="";
    for(var i=0;i<papers.length;i++){
        var div_id="paper"+i;
        document.getElementById(id).innerHTML+="<div class='paper' id="+div_id+"></div>";
    }
    for(var i=0;i<papers.length;i++){
        var div_id="paper"+i;
        $('#'+div_id).removeAttr('_echarts_instance_');
        document.getElementById(div_id).innerHTML="";
    }
    for(var i=0;i<papers.length;i++){
        var div_id="paper"+i;
        $('#'+div_id).removeAttr('_echarts_instance_');
        var myCharts0=echarts.init(document.getElementById(div_id));
        var time=[];
        console.log(papers[i])
        for(var j=papers[i].pyear;j<=current_year;j++){
            time.push(j.toString());
        }
        var paper_title=papers[i]["title"];
        var flag=0;
        // $.each(award_paper,function (index,award) {
        //     if(award["title"].toLowerCase()==paper_title.toLowerCase()){
        //         paper_title=award["type"].slice(0,1)+(i+1)+". "+paper_title;
        //         paper_title='{a|' + paper_title.slice(0, 1) + '}' + '  ' + paper_title.slice(1);
        //         flag=1;
        //         return false;
        //     }
        // });
        if(flag==0){
            if(papers[i].pyear>=current_year-3)
                paper_title='{b|' + "N" + '}' + '  ' +(i+1)+". "+ paper_title;
            else
                paper_title=(i+1)+". "+paper_title;

        }
        if(paper_title.length>150){
            paper_title=paper_title.slice(0,150);
            paper_title+="..."
        }
        var paper_subtitle="citations: "+papers[i].cited_count+'. '+'Authors: ';
        for(var j=0;j<papers[i].name.length;j++){
            paper_subtitle+=papers[i].name[j];
            if(j!=papers[i].name.length-1)
                paper_subtitle+=', ';
        }
        if(paper_subtitle.length>100){
            paper_subtitle=paper_subtitle.slice(0,100);
            paper_subtitle+="..."
        }
        // console.log(paper_subtitle);
        var color;
        if(papers[i].type=="I")
            color="#fdf2b7";
        else if(papers[i].type=="II")
            color="#fdf2b7";
        else
            color="#fdf2b7";
        var option0 = {
            title:{
                text:paper_title,
                textStyle:{
                    fontSize:15,
                    rich: {
                        a: {
                            color: '#fff',
                            backgroundColor: '#ed4a09',
                            width: 20,
                            height: 20,
                            align: 'center',
                            borderRadius: 2
                        },
                        b: {
                            color: '#fff',
                            backgroundColor: '#BACC28',
                            width: 20,
                            height: 20,
                            align: 'center',
                            borderRadius: 2
                        }
                    },
                },

                subtext:paper_subtitle
            },
            grid:{
                top:'30%',
                width:"30%",
                bottom:'30%',
                right:'5%'
            },
            xAxis: {
                boundaryGap: false,
                type: 'category',
                data: papers[i].years.sort((a,b)=>Number(a.year)-Number(b.year)).map(d=>Number(d.year)),
                axisLabel:{
                    show:true,
                    showMinLabel:true,
                    showMaxLabel:true,
                    // interval:function (index,value) {
                    //     if(index==0||index==time.length-1)
                    //         return value;
                    //     else return "";
                    // }
                },
                // axisLine:{
                //     show:false
                // },
                axisTick:{
                    show:true
                },
                splitLine:{
                    show:false
                }
            },
            yAxis: {
                type: 'value',
                axisLabel:{
                    show:false,

                },
                axisLine:{
                    show:false
                },
                axisTick:{
                    show:false
                },
                splitLine:{
                    show:false
                }
            },
            series: [{
                data:papers[i].years.sort((a,b)=>Number(a.year)-Number(b.year)).map(d=>d.count),
                type: 'line',
                symbolSize:0,
                areaStyle:{
                    color:color
                }
            }
            ]
        };
        myCharts0.setOption(option0);
    }
}