// Draw world map with country-level metrics
function countryDistributionMap(showData, id) {
// Scatter configuration:
    let option = {
        geo: [{
            map: "world",
            zoom: 1.2,
            // roam:true,
            label: {
                emphasis: {
                    show: false
                }
            },
            itemStyle: {
                normal: {
                    borderColor: 'rgba(0,63,140,075)',
                    shadowColor: 'rgba(0,63,140,0.25)',
                    shadowOffsetY: 20,
                    shadowBlur: 30
                }
            }
        }],
        animationDurationUpdate: 200,
        animationEasingUpdate: 'quinticInOut',
        tooltip: {
            padding: 0,
            formatter: function (params) {
                if (typeof params.data === "undefined") {
                    return ""
                }
                if ('value' in params.data && typeof params.data.value === 'number') {
                    const {name, value} = params.data
                    return `<div style="tbackground-color: red; /* 浏览器不支持时显示 */
                            background-image: linear-gradient(#136276, #00416A);height: 100%;width: 100%;color:#9EDAD9;border: 1px solid transparent;border-radius: 3px">
                        <p style="margin: 0;padding: 5px"><span>Location</span>: <span>${name}</span></p>
                        <p style="margin: 0;padding: 5px"><span>Count</span>: <span>${value}</span></p>
                    </div>
                    `;
                }
            }
        },
        grid: {
            left: '25%',
            right: '25%',
            top: '5%',
            bottom: '5%'
        },
        visualMap: [{
            show: false,
            dimension: 0,
            left: 10,
            itemWidth: 12,
            min: showData[showData.length - 1].value,// 改变的数据在这里
            max: showData[0].value,
            text: ['High', 'Low'],
            seriesIndex: 0,
            textStyle: {
                color: '#ddd'
            },
            inRange: {
                color: ['#79c8d4', '#105684']
                // color: ['#B2CAE0', '#D2EAFF', '#8AC6FD', '#3d55a7']
            }
        }],
        series: [
            {
                id: 'map',
                type: 'map',
                top: '10%',
                geoIndex: 0,
                bottom: '25%',
                left: '10%',
                right: '10%',
                label: {
                    normal: {
                        show: false,
                    },
                    emphasis: {
                        show: false,
                    }
                },
                data: showData
            }
        ]
    };
    let myChart = echarts.init(document.getElementById(id));
    myChart.setOption(option);
    myChart.on('mouseover', function (params) {
        myChart.dispatchAction({
            type: 'downplay',
            seriesIndex: params.seriesIndex,
            dataIndex: params.dataIndex
        });
    });
}
