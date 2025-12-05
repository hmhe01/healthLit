function wordCloud(data,id){
    let option = {
        backgroundColor: '#fff',
        series: [{
            type: 'wordCloud',
            sizeRange: [10, 50],
            rotationRange: [0, 0],
            rotationStep: 45,
            gridSize: 2,
            drawOutOfBound: true,
            shape: 'pentagon',
            textStyle: {
                normal: {
                    color: '#1457A0'
                }
            },
            data: data.sort(function(a, b) {
                return b.value - a.value;
            })
        }]
    }

    let myChart = echarts.init(document.getElementById(id));
    myChart.setOption(option, true);

}