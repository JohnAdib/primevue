import { mount } from '@vue/test-utils';
import InputMask from './InputMask.vue';

describe('InputMask.vue', () => {
    it('should exist', async () => {
        const wrapper = mount(InputMask, {
            props: {
                modelValue: null,
                mask: '99-999999',
                placeholder: '99-999999'
            }
        });

        expect(wrapper.find('.p-inputmask.p-component').exists()).toBe(true);
        expect(wrapper.find('.p-inputmask.p-component').attributes().placeholder).toBe('99-999999');

        const event = { target: { value: '1' } };

        await wrapper.vm.onInput(event);

        expect(wrapper.emitted()['update:modelValue'][0]).toEqual(['1']);
    });

    it.each([
        [true, ''],
        [true, null],
        [false, ''],
        [false, null]
    ])('clears the model and mask when unmask is %s and reset is %s', async (unmask, emptyValue) => {
        vi.useFakeTimers();
        const wrapper = mount(InputMask, {
            props: {
                modelValue: '',
                mask: '999-99',
                unmask
            }
        });

        try {
            await vi.advanceTimersByTimeAsync(20);
            await wrapper.find('input').setValue('12345');
            const typedValue = unmask ? '12345' : '123-45';

            expect(wrapper.emitted('update:modelValue')).toContainEqual([typedValue]);
            await wrapper.setProps({ modelValue: typedValue });
            await vi.advanceTimersByTimeAsync(20);
            expect(wrapper.find('input').element.value).toBe('123-45');
            const previousEvents = wrapper.emitted('update:modelValue')?.length ?? 0;

            await wrapper.setProps({ modelValue: emptyValue });
            await vi.advanceTimersByTimeAsync(20);

            expect(wrapper.find('input').element.value).toBe('');
            expect((wrapper.emitted('update:modelValue') ?? []).slice(previousEvents)).not.toContainEqual([typedValue]);
            await wrapper.find('input').setValue('67890');
            expect(wrapper.emitted('update:modelValue').at(-1)).toEqual([unmask ? '67890' : '678-90']);
        } finally {
            wrapper.unmount();
            vi.useRealTimers();
        }
    });

    it('keydown event', async () => {
        const wrapper = mount(InputMask, {
            props: {
                modelValue: null,
                mask: '99/99/9999'
            }
        });

        const event = { target: { value: '1' } };

        await wrapper.vm.onKeyDown(event);

        expect(wrapper.emitted().keydown[0]).toEqual([event]);
    });
});
