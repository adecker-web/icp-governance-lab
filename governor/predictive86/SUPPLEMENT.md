# Secondary readout test

The registered tuning step assigned the title expert zero weight on both clocks. The primary definition, training periods, selection and test criteria remain fixed. Before scoring the held-out outcomes we add three diagnostic comparisons to distinguish a rejected language feature from a useful independent text model.

* Score the Gen 2 title expert by itself, with its original action-based smoothing.
* Train a separate four-output linear layer using the frozen 128-bit Gen 2 title representation together with the structured fields. Use one chronological pass on the fitting partition. Initialize at equal class probabilities. Each input activates its categorical history features. The title contributes a signed dot product on the centered binary features divided by 32. Update coefficients with the residual from the raw output, a learning rate of 1/256 and truncation toward zero. Accumulate the equivalent title updates in a kernel table, rounding each resulting update once. Clamp scores to at least one before normalization.
* Repeat the identical procedure with the title contribution suppressed. Fit prediction sets on the same separate calibration sample for all three comparisons. These models cannot replace the primary model or change its win rule. This is a supervised readout experiment. It does not change the underlying decoder.
