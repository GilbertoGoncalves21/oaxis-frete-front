import { TestBed } from '@angular/core/testing';
import { throwError, of } from 'rxjs';

import { EMPTY, PhoneUtils, SwalUtils } from 'src/app/shared/utils';
import { ContactRequest, ContactResponse } from '../../models/contact.model';
import { ContactService } from '../../services/contact.service';
import { ContactsPageComponent } from './contacts-page.component';

describe('ContactsPageComponent', () => {
    let contacts: ContactResponse[];
    let createdRequest: ContactRequest | undefined;
    let updatedRequest: ContactRequest | undefined;
    let updatedId: string | undefined;
    let deletedId: string | undefined;
    let mainId: string | undefined;

    beforeEach(async () => {
        createdRequest = undefined;
        updatedRequest = undefined;
        updatedId = undefined;
        deletedId = undefined;
        mainId = undefined;

        contacts = [
            {
                id: 'contact-1',
                name: 'Ana Operacoes',
                whatsapp: '5542999999999',
                mainContact: true,
                email: 'ana@oaxis.com',
                createdAt: '2026-05-01T00:00:00Z',
                jobTitle: 'Operacoes',
            },
        ];

        const contactService = {
            list: () => of(contacts),
            create: (request: ContactRequest) => {
                createdRequest = request;
                return of(contacts[0]);
            },
            update: (id: string, request: ContactRequest) => {
                updatedId = id;
                updatedRequest = request;
                return of(contacts[0]);
            },
            delete: (id: string) => {
                deletedId = id;
                return of(undefined);
            },
            setMain: (id: string) => {
                mainId = id;
                return of(contacts[0]);
            },
        } satisfies Pick<ContactService, 'list' | 'create' | 'update' | 'delete' | 'setMain'>;

        vi.spyOn(SwalUtils, 'showLoading').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showSuccessMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showErrorMessage').mockImplementation(() => undefined);
        vi.spyOn(SwalUtils, 'showConfirmationDialog').mockResolvedValue(true);

        await TestBed.configureTestingModule({
            imports: [ContactsPageComponent],
            providers: [{ provide: ContactService, useValue: contactService }],
        })
            .overrideComponent(ContactsPageComponent, {
                set: { template: EMPTY },
            })
            .compileComponents();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should load contacts on init', () => {
        const fixture = TestBed.createComponent(ContactsPageComponent);
        fixture.detectChanges();

        expect(fixture.componentInstance.contacts()).toEqual(contacts);
        expect(fixture.componentInstance.loading()).toBe(false);
    });

    it('should open create mode with clean form', () => {
        const fixture = TestBed.createComponent(ContactsPageComponent);
        const component = fixture.componentInstance;

        component.openCreate();

        expect(component.editContact()).toBeNull();
        expect(component.showForm()).toBe(true);
        expect(component.form.getRawValue()).toEqual({
            name: '',
            jobTitle: '',
            whatsapp: '',
            email: '',
        });
    });

    it('should open edit mode and normalize whatsapp', () => {
        const fixture = TestBed.createComponent(ContactsPageComponent);
        const component = fixture.componentInstance;

        vi.spyOn(PhoneUtils, 'toNationalDigits').mockReturnValue('42999999999');

        component.openEdit(contacts[0]);

        expect(component.editContact()?.id).toBe('contact-1');
        expect(component.form.getRawValue().whatsapp).toBe('42999999999');
    });

    it('should create contact when not editing', () => {
        const fixture = TestBed.createComponent(ContactsPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            name: 'Bruno',
            jobTitle: 'Financeiro',
            whatsapp: '(42) 99999-1234',
            email: 'bruno@oaxis.com',
        });

        vi.spyOn(PhoneUtils, 'toNationalDigits').mockReturnValue('42999991234');
        component.save();

        expect(createdRequest).toEqual({
            name: 'Bruno',
            jobTitle: 'Financeiro',
            whatsapp: '42999991234',
            email: 'bruno@oaxis.com',
            mainContact: false,
        });
        expect(SwalUtils.showSuccessMessage).toHaveBeenCalledWith('Contato criado!');
    });

    it('should update contact when editing', () => {
        const fixture = TestBed.createComponent(ContactsPageComponent);
        const component = fixture.componentInstance;

        component.openEdit(contacts[0]);
        component.form.patchValue({ name: 'Ana Atualizada', whatsapp: '42999990000' });
        vi.spyOn(PhoneUtils, 'toNationalDigits').mockReturnValue('42999990000');

        component.save();

        expect(updatedId).toBe('contact-1');
        expect(updatedRequest?.mainContact).toBe(true);
        expect(SwalUtils.showSuccessMessage).toHaveBeenCalledWith('Contato atualizado!');
    });

    it('should delete and set main contact', async () => {
        const fixture = TestBed.createComponent(ContactsPageComponent);
        const component = fixture.componentInstance;

        component.delete(contacts[0]);
        await Promise.resolve();
        component.setMain(contacts[0]);

        expect(deletedId).toBe('contact-1');
        expect(mainId).toBe('contact-1');
    });

    it('should show backend error on save failure', async () => {
        const service = TestBed.inject(ContactService);
        vi.spyOn(service, 'create').mockReturnValue(
            throwError(() => ({ error: { message: 'Erro ao salvar contato' } })),
        );

        const fixture = TestBed.createComponent(ContactsPageComponent);
        const component = fixture.componentInstance;

        component.form.setValue({
            name: 'Bruno',
            jobTitle: '',
            whatsapp: '42999990000',
            email: '',
        });

        component.save();
        await Promise.resolve();

        expect(SwalUtils.showErrorMessage).toHaveBeenCalledWith('Erro ao salvar contato');
    });
});
