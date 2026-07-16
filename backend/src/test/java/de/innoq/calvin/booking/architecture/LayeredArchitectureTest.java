package de.innoq.calvin.booking.architecture;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import jakarta.persistence.Entity;

import org.springframework.data.repository.Repository;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RestController;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

/**
 * Erzwingt die in {@code .claude/rules/backend/micro-architecture.md} festgelegte Layered
 * Architecture des Booking Service. Verletzungen lassen den Build scheitern, statt sich
 * auf eine manuelle Prüfung zu verlassen.
 */
@AnalyzeClasses(packages = "de.innoq.calvin.booking", importOptions = ImportOption.DoNotIncludeTests.class)
class LayeredArchitectureTest {

	/**
	 * Die Abhängigkeit zeigt immer nach innen: controller -> service -> repository ->
	 * model. dto ist ein Grenzobjekt und wird von controller und service genutzt.
	 */
	@ArchTest
	static final ArchRule schichten_zeigen_nach_innen = layeredArchitecture().consideringAllDependencies()
		.layer("Controller")
		.definedBy("..controller..")
		.layer("Service")
		.definedBy("..service..")
		.layer("Repository")
		.definedBy("..repository..")
		.layer("Model")
		.definedBy("..model..")

		.whereLayer("Controller")
		.mayNotBeAccessedByAnyLayer()
		.whereLayer("Service")
		.mayOnlyBeAccessedByLayers("Controller")
		.whereLayer("Repository")
		.mayOnlyBeAccessedByLayers("Service")
		.whereLayer("Model")
		.mayOnlyBeAccessedByLayers("Service", "Repository");

	@ArchTest
	static final ArchRule controller_rufen_repository_nicht_direkt_auf = noClasses().that()
		.resideInAPackage("..controller..")
		.should()
		.dependOnClassesThat()
		.resideInAPackage("..repository..")
		.as("Ein Controller darf nie direkt ein Repository aufrufen (nur über den Service)");

	@ArchTest
	static final ArchRule model_kennt_keine_andere_schicht = noClasses().that()
		.resideInAPackage("..model..")
		.should()
		.dependOnClassesThat()
		.resideInAnyPackage("..controller..", "..service..", "..repository..", "..dto..")
		.as("Der model-Layer (Entities) kennt keine der anderen Schichten");

	@ArchTest
	static final ArchRule rest_controller_liegen_im_controller_paket = classes().that()
		.areAnnotatedWith(RestController.class)
		.should()
		.resideInAPackage("..controller..");

	@ArchTest
	static final ArchRule services_liegen_im_service_paket = classes().that()
		.areAnnotatedWith(Service.class)
		.should()
		.resideInAPackage("..service..");

	@ArchTest
	static final ArchRule repositories_liegen_im_repository_paket = classes().that()
		.areAssignableTo(Repository.class)
		.and()
		.areInterfaces()
		.should()
		.resideInAPackage("..repository..");

	@ArchTest
	static final ArchRule entities_liegen_im_model_paket = classes().that()
		.areAnnotatedWith(Entity.class)
		.should()
		.resideInAPackage("..model..");

}
