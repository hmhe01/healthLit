
function countryRankStripe(data, id){
    let max = data[0].value;
    let yAxisData = []
    let seriesData = []
    for(let i=0; i<data.length; i++){
        if(max<data[i].value){
            max = data[i].value;
        }
        yAxisData.push(data[i].name);
        seriesData.push(data[i].value);
    }

    let option =  {
        backgroundColor: 'transparent',
        tooltip: {
            show: true,
        },
        animation: true,
        grid: {
            top:'2%',
            bottom: '5%',
            left: '15%',
            right:'15%'
        },
        yAxis: {
            data: yAxisData,
            axisLine: {
                show:false,
                lineStyle: {
                    color: '#BAE7FF',
                },
            },
            axisTick: {
                show:false,
                lineStyle: {
                    color: '#BAE7FF',
                },
            },
            splitLine: {
                show: false,
            },
            axisLabel: {
                show: true,
                margin: 14,
                fontSize: 11,
                color: '#BAE7FF',
            },
        },
        xAxis: [
            {
                name: '',
                nameTextStyle: {
                    fontSize: 11,
                    color: '#BAE7FF',
                },
                splitArea: { show: false },
                type: 'value',
                gridIndex: 0,
                minInterval: 1,
                max: 9000,
                // interval: 0,
                splitNumber: 5,
                splitLine: {
                    show: false,
                },
                axisTick: {
                    show: false,
                },
                axisLine: {
                    show: false,
                },
                axisLabel: {
                    show: false,
                    margin: 14,
                    fontSize: 11,
                    color: '#BAE7FF',
                },
            }
        ],
        series: [
            {
                name: '',
                type: 'bar',
                barWidth: 22,
                itemStyle: {
                    // @ts-ignore
                    normal: {
                        color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
                            {
                                offset: 0,
                                color: '#4FCAE2',
                            },
                            {
                                offset: 1,
                                color: '#4FCAE2',
                            },
                        ]),
                    },
                },
                label:{
                    show:true,
                    verticalAlign:"middle",
                    position:'right'
                },
                data: seriesData,
                z: 10,
                zlevel: 0,
            },
            {
                // 分隔
                type: 'pictorialBar',
                itemStyle: {
                    normal: {
                        color: 'rgba(24, 27, 36, 0.63)',
                    },
                },
                symbolRepeat: 'fixed',
                symbolMargin: 4,
                symbol: 'rect',
                symbolClip: true,
                symbolSize: [5, 22],
                symbolPosition: 'start',
                symbolOffset: [1, 1],
                data: seriesData,
                width: 2,
                z: 0,
                zlevel: 1,
            },
            {
                name: 'Outer frame',
                type: 'bar',
                barGap: '-110%', // controls outer frame thickness
                barWidth: 22,
                itemStyle: {
                    normal: {
                        // color: 'transparent',
                        // barBorderRadius: 0,
                        label: {
                            show: false,
                            position: 'top',
                        },
                    },
                },
                z: 0,
            }
        ],
    };

    let myChart = echarts.init(document.getElementById(id));

    myChart.setOption(option, true);
}

function countryRankBar(data) {
    // 轴线数据
    let seriesData = [];
    for (let i = 0; i < data.length; i++) {
        const {name, value} = data[i];
        let configuration = {name, value};
        seriesData.push(configuration)
    }
    // 最大值
    const MAXValue = data[0].value
    // 注入数据
    const $box_container_histogram_list = $('#box_container_histogram_list')
    // 清除文件
    $box_container_histogram_list.empty()
    // 准备数据
    for (let i = 0; i < seriesData.length; i++) {
        const {name, value} = seriesData[i];
        const id = 'bchl_box_length' + value
        // 绘制占比
        // MAXValue
        let show = Number((((value / MAXValue) / 2) * 100).toFixed(2))
        $box_container_histogram_list.append(`
             <li class="bchl_box">
                            <p class="bchl_box_title">${name}</p>
                            <div class="bchl_box_length_container">
                               <div class="bchl_box_length" id='${id}'></div>
                                <span class="bchl_box_text"> ${value}%</span>
                            </div>
                    </li>
        `)
        let $id = $(`#${id}`)
        $id.empty()
        for (let j = 0; j < Math.floor(show); j++) {
            $id.append(`<span class="bchl_box_length_container"></span>`)
        }
        // 取余
        let width=null;
        //0.21vw
        let widthNum=0.21;
        if (show > 2) {
            width = (show % 2) * widthNum
            $id.append(`<span class="bchl_box_length_container" style="width: ${width}vw"></span>`)
        } else {
            width = (show - 1) * widthNum
            $id.append(`<span class="bchl_box_length_container" style="width: ${width}vw"></span>`)
        }
    }

}

