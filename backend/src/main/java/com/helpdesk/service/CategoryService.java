package com.helpdesk.service;

import com.helpdesk.dto.CategoryDtos.CategoryRequest;
import com.helpdesk.dto.CategoryDtos.CategoryResponse;
import com.helpdesk.entity.Category;
import com.helpdesk.exception.ConflictException;
import com.helpdesk.exception.ResourceNotFoundException;
import com.helpdesk.repository.CategoryRepository;
import com.helpdesk.repository.TicketRepository;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final TicketRepository ticketRepository;

    public CategoryService(CategoryRepository categoryRepository, TicketRepository ticketRepository) {
        this.categoryRepository = categoryRepository;
        this.ticketRepository = ticketRepository;
    }

    public List<CategoryResponse> findAll() {
        return categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "name"))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        String name = request.name().trim();
        String code = request.code().trim().toUpperCase();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("Une catégorie avec ce nom existe déjà");
        }
        if (categoryRepository.existsByCodeIgnoreCase(code)) {
            throw new ConflictException("Une catégorie avec ce code existe déjà");
        }
        Category category = new Category(name, code, request.description(), request.slaHours());
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = getEntity(id);
        String name = request.name().trim();
        String code = request.code().trim().toUpperCase();
        if (!category.getName().equalsIgnoreCase(name) && categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("Une catégorie avec ce nom existe déjà");
        }
        if (!category.getCode().equalsIgnoreCase(code) && categoryRepository.existsByCodeIgnoreCase(code)) {
            throw new ConflictException("Une catégorie avec ce code existe déjà");
        }
        category.setName(name);
        category.setCode(code);
        category.setDescription(request.description());
        category.setSlaHours(request.slaHours());
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public void delete(Long id) {
        Category category = getEntity(id);
        if (ticketRepository.existsByCategoryId(id)) {
            throw new ConflictException("Impossible de supprimer une catégorie liée à des tickets");
        }
        categoryRepository.delete(category);
    }

    public Category getEntity(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Catégorie introuvable : " + id));
    }

    private CategoryResponse toResponse(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getCode(), c.getDescription(), c.getSlaHours());
    }
}
