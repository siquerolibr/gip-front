import HttpService from "@/services/configuracao/HttpService";

let DashboardService = {
    getMetrics(filtros) {
        let url = `/dashboard/metrics?`;

        // Adiciona os filtros à URL
        if (filtros) {
            const params = [];
            if (filtros.setorPublico) params.push(`idSetorPublico=${filtros.setorPublico}`);
            if (filtros.statusContrato) params.push(`statusContrato=${encodeURIComponent(filtros.statusContrato)}`);
            if (filtros.tipoContrato) params.push(`tipoContrato=${encodeURIComponent(filtros.tipoContrato)}`);
            if (filtros.statusManutencao) params.push(`statusManutencao=${encodeURIComponent(filtros.statusManutencao)}`);

            url += params.join('&');
        }

        return HttpService.backApi.get(url);
    }
}

export default DashboardService;
