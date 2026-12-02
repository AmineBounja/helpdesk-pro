package com.helpdesk.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

	@Bean
	public OpenAPI helpdeskOpenApi() {
		return new OpenAPI()
				.info(new Info()
						.title("Helpdesk API")
						.version("1.0")
						.description("API REST de gestion des incidents informatiques"));
	}
}
