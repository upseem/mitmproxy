import * as React from "react";
import ModalLayout from "./ModalLayout";
import OptionContent from "./OptionModal";
import EditResendModal from "./EditResendModal";
import MapRuleModal from "./MapRuleModal";

function OptionModal() {
    return (
        <ModalLayout>
            <OptionContent />
        </ModalLayout>
    );
}

export default {
    OptionModal,
    EditResendModal,
    MapRuleModal,
};
