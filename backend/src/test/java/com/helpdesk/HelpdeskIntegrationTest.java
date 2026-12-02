package com.helpdesk;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class HelpdeskIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void fullItsmTicketLifecycleWithJwtRolesAndInternalNotes() throws Exception {
        // 1. Login as seeded EMPLOYEE
        MvcResult empLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"employe@helpdesk.local\",\"password\":\"Employe@2026\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("EMPLOYEE"))
                .andReturn();

        String empToken = extractToken(empLogin);

        // 2. EMPLOYEE is forbidden from /api/admin/users and /api/users/agents
        mockMvc.perform(get("/api/admin/users").header("Authorization", "Bearer " + empToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/users/agents").header("Authorization", "Bearer " + empToken))
                .andExpect(status().isForbidden());

        // 3. EMPLOYEE fetches categories and creates a ticket
        MvcResult catRes = mockMvc.perform(get("/api/categories").header("Authorization", "Bearer " + empToken))
                .andExpect(status().isOk())
                .andReturn();
        assertThat(catRes.getResponse().getContentAsString()).contains("NET");

        MvcResult createdRes = mockMvc.perform(post("/api/tickets")
                        .header("Authorization", "Bearer " + empToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Problème imprimante étage 2\",\"description\":\"Impossible d'imprimer les factures depuis le poste comptable.\",\"priority\":\"HIGH\",\"categoryId\":1}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andExpect(jsonPath("$.ticketKey").isNotEmpty())
                .andReturn();

        long ticketId = ((Number) JsonParserFactory.getJsonParser()
                .parseMap(createdRes.getResponse().getContentAsString())
                .get("id")).longValue();

        // 4. EMPLOYEE cannot post an internal note
        mockMvc.perform(post("/api/tickets/" + ticketId + "/comments")
                        .header("Authorization", "Bearer " + empToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"Note cachée\",\"internalNote\":true}"))
                .andExpect(status().isForbidden());

        // 5. Login as AGENT, assign ticket, post internal note + public reply, resolve ticket
        MvcResult agentLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"agent@helpdesk.local\",\"password\":\"Agent@2026\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("AGENT"))
                .andReturn();
        String agentToken = extractToken(agentLogin);
        long agentId = ((Number) ((Map<?, ?>) JsonParserFactory.getJsonParser()
                .parseMap(agentLogin.getResponse().getContentAsString())
                .get("user")).get("id")).longValue();

        mockMvc.perform(patch("/api/tickets/" + ticketId + "/assign")
                        .header("Authorization", "Bearer " + agentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"assigneeId\":" + agentId + "}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"));

        mockMvc.perform(post("/api/tickets/" + ticketId + "/comments")
                        .header("Authorization", "Bearer " + agentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"Vérification pilote en interne\",\"internalNote\":true}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/tickets/" + ticketId + "/comments")
                        .header("Authorization", "Bearer " + agentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"Pilote réinstallé, pouvez-vous retester ?\",\"internalNote\":false}"))
                .andExpect(status().isCreated());

        // 6. EMPLOYEE only sees the public reply, never the internal note
        MvcResult empComments = mockMvc.perform(get("/api/tickets/" + ticketId + "/comments")
                        .header("Authorization", "Bearer " + empToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andReturn();
        assertThat(empComments.getResponse().getContentAsString()).doesNotContain("Vérification pilote en interne");

        // 7. AGENT sees both comments
        mockMvc.perform(get("/api/tickets/" + ticketId + "/comments")
                        .header("Authorization", "Bearer " + agentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }

    private String extractToken(MvcResult res) throws Exception {
        Map<String, Object> map = JsonParserFactory.getJsonParser()
                .parseMap(res.getResponse().getContentAsString());
        return (String) map.get("token");
    }
}
