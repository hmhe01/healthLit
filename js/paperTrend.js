function paperTrendBar(Data, id) {
    let data = Data;
    let xAxisData = Data;
    let maxValue = data.max;

    //console.info(Data);

    let myChart = echarts.init(document.getElementById(id));
    let option = {
        title: {
            text: 'Yearly Paper Count',
            top: '0%',
            left: '15%',
 
            textStyle: {
              fontSize: 13

            }
        },
        grid: {
            top: '15%',
            left: '15%',
            right: '5%',
            bottom: '15%',
        },
        tooltip: {
            trigger: 'axis',
            padding: 0,
            borderWidth: 0,
            formatter: function (data) {// tooltip content
                return `<div style="tbackground-color: red; /* 浏览器不支持时显示 */
                            background-image: linear-gradient(#136276, #00416A);height: 100%;width: 100%;color:#9EDAD9;border: 1px solid transparent;border-radius: 3px">
                        <p style="margin: 0;padding: 5px"><span>Year</span>: <span>${data[0].name}</span></p>
                        <p style="margin: 0;padding: 5px"><span>Number of papers</span>: <span>${data[0].value}</span></p>
                    </div>
                    `;
            }
        },
        xAxis: {
            type: 'category',
            data: xAxisData,
            axisLabel: {
                color: '#74787c',
            },
        },
        yAxis: {
            axisLine: {
                show: true
            },
            splitLine: {
                show: false
            },
            axisLabel: {
                color: '#74787c',
                formatter: '{value}'
            },
            type: 'value',
            max: maxValue,
        },
        series: [
            {
                type: 'bar',
                smooth: true,
                color: "#6ed0dd",
                label: {
                    show: true,
                    position: 'top',
                    formatter: '{c}',
                    color: "#fff"
                },
                data,
            }
        ]
    };

    myChart.setOption(option, true);
}
